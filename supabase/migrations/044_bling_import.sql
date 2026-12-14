-- ============================================================
-- 044_bling_import.sql
-- Nexo Gestão
--
-- "Importar do Bling" (Configurações): o navegador lê o backup .zip
-- do Bling, monta os dados e manda em lotes para as funções abaixo.
--
--   1. coluna import_ref ("bling:<id>") em produtos, clientes,
--      fornecedores, pedidos, compras e contas: rodar a importação
--      de novo não duplica nada (o que já entrou é pulado);
--   2. durante a importação (nexo.importing = on) o banco NÃO:
--      baixa estoque nem grava histórico de estoque de venda/compra
--      antiga, conta pedido no limite do plano, nem grava o histórico
--      de alterações linha por linha;
--   3. funções bling_import_* (só quem pode editar Configurações).
--
-- Pedidos antigos entram como concluídos, sem mexer no estoque de hoje
-- nem no saldo das contas. O estoque de cada produto vem do Bling.
--
-- Rode depois da 043.
-- ============================================================

BEGIN;

-- ------------------------------------------------------------
-- 1. import_ref
-- ------------------------------------------------------------
DO $$
DECLARE
    v_table text;
BEGIN
    FOREACH v_table IN ARRAY ARRAY[
        'products', 'customers', 'suppliers', 'orders', 'purchases',
        'accounts_receivable', 'accounts_payable'
    ] LOOP
        EXECUTE format('ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS import_ref text', v_table);
        EXECUTE format(
            'CREATE UNIQUE INDEX IF NOT EXISTS %I ON public.%I (organization_id, import_ref) WHERE import_ref IS NOT NULL',
            v_table || '_import_ref_key', v_table
        );
    END LOOP;
END
$$;

CREATE INDEX IF NOT EXISTS customers_org_document_idx ON public.customers (organization_id, document);
CREATE INDEX IF NOT EXISTS customers_org_lower_name_idx ON public.customers (organization_id, lower(btrim(name)));
CREATE INDEX IF NOT EXISTS products_org_lower_name_idx ON public.products (organization_id, lower(btrim(name)));
CREATE INDEX IF NOT EXISTS suppliers_org_lower_name_idx ON public.suppliers (organization_id, lower(btrim(name)));

-- ------------------------------------------------------------
-- 2. Modo importação: só vale dentro da transação da função
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_importing()
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
    SELECT coalesce(current_setting('nexo.importing', true), '') = 'on';
$$;

DO $$
DECLARE
    v_table text;
BEGIN
    FOREACH v_table IN ARRAY ARRAY[
        'products', 'customers', 'suppliers', 'orders', 'purchases',
        'accounts_receivable', 'accounts_payable'
    ] LOOP
        IF EXISTS (
            SELECT 1 FROM pg_trigger
            WHERE tgname = 'audit_log' AND tgrelid = format('public.%I', v_table)::regclass
        ) THEN
            EXECUTE format('DROP TRIGGER audit_log ON public.%I', v_table);
            EXECUTE format(
                'CREATE TRIGGER audit_log AFTER INSERT OR UPDATE OR DELETE ON public.%I
                 FOR EACH ROW WHEN (NOT public.is_importing()) EXECUTE FUNCTION public.write_audit_log()',
                v_table
            );
        END IF;
    END LOOP;
END
$$;

DROP TRIGGER IF EXISTS stock_movement_on_order_item ON public.order_items;
CREATE TRIGGER stock_movement_on_order_item
    AFTER INSERT ON public.order_items
    FOR EACH ROW WHEN (NOT public.is_importing())
    EXECUTE FUNCTION public.stock_movement_on_order_item();

DROP TRIGGER IF EXISTS enforce_orders_plan_limit ON public.orders;
CREATE TRIGGER enforce_orders_plan_limit
    BEFORE INSERT ON public.orders
    FOR EACH ROW WHEN (NOT public.is_importing())
    EXECUTE FUNCTION public.enforce_plan_limit('orders');

DROP TRIGGER IF EXISTS stock_movement_on_purchase_item ON public.purchase_items;
CREATE TRIGGER stock_movement_on_purchase_item
    AFTER INSERT ON public.purchase_items
    FOR EACH ROW WHEN (NOT public.is_importing())
    EXECUTE FUNCTION public.stock_movement_on_purchase_item();

-- ------------------------------------------------------------
-- 3. Ajudantes
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.bling_import_begin()
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_organization_id uuid := public.get_user_organization_id();
BEGIN
    IF auth.uid() IS NULL OR v_organization_id IS NULL THEN
        RAISE EXCEPTION 'Usuário não autenticado.';
    END IF;

    IF NOT public.has_permission('settings', 'edit') THEN
        RAISE EXCEPTION 'Só quem pode mexer nas Configurações pode importar dados.';
    END IF;

    PERFORM set_config('nexo.importing', 'on', true);
    RETURN v_organization_id;
END;
$$;

REVOKE ALL ON FUNCTION public.bling_import_begin() FROM PUBLIC;

/** Cliente pelo CPF/CNPJ (só números) ou, sem documento, pelo nome exato. */
CREATE OR REPLACE FUNCTION public.bling_find_customer(p_org uuid, p_document text, p_name text)
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT coalesce(
        (SELECT id FROM public.customers
         WHERE organization_id = p_org AND nullif(p_document, '') IS NOT NULL AND document = p_document
         ORDER BY created_at LIMIT 1),
        (SELECT id FROM public.customers
         WHERE organization_id = p_org AND nullif(btrim(p_name), '') IS NOT NULL
           AND lower(btrim(name)) = lower(btrim(p_name))
         ORDER BY created_at LIMIT 1)
    );
$$;

REVOKE ALL ON FUNCTION public.bling_find_customer(uuid, text, text) FROM PUBLIC;

/** Produto pelo código (SKU) ou pelo nome exato; prefere o ativo. */
CREATE OR REPLACE FUNCTION public.bling_find_product(p_org uuid, p_sku text, p_name text)
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT coalesce(
        (SELECT id FROM public.products
         WHERE organization_id = p_org AND nullif(btrim(p_sku), '') IS NOT NULL AND sku = btrim(p_sku)
         LIMIT 1),
        (SELECT id FROM public.products
         WHERE organization_id = p_org AND nullif(btrim(p_name), '') IS NOT NULL
           AND lower(btrim(name)) = lower(btrim(p_name))
         ORDER BY (status = 'active') DESC, created_at LIMIT 1)
    );
$$;

REVOKE ALL ON FUNCTION public.bling_find_product(uuid, text, text) FROM PUBLIC;

/** Categoria de produto pelo caminho "Pai>>Filho" (cria o que faltar). */
CREATE OR REPLACE FUNCTION public.bling_category_path(p_org uuid, p_path text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_parent uuid := NULL;
    v_id uuid;
    v_name text;
BEGIN
    IF nullif(btrim(coalesce(p_path, '')), '') IS NULL THEN
        RETURN NULL;
    END IF;

    FOREACH v_name IN ARRAY string_to_array(p_path, '>>') LOOP
        v_name := left(btrim(v_name), 80);
        CONTINUE WHEN v_name = '';

        SELECT id INTO v_id FROM public.categories
        WHERE organization_id = p_org AND type = 'product'
          AND parent_id IS NOT DISTINCT FROM v_parent
          AND lower(btrim(name)) = lower(v_name);

        IF v_id IS NULL THEN
            INSERT INTO public.categories (organization_id, user_id, type, name, parent_id)
            VALUES (p_org, auth.uid(), 'product', v_name, v_parent)
            RETURNING id INTO v_id;
        END IF;

        v_parent := v_id;
        v_id := NULL;
    END LOOP;

    RETURN v_parent;
END;
$$;

REVOKE ALL ON FUNCTION public.bling_category_path(uuid, text) FROM PUBLIC;

-- ------------------------------------------------------------
-- 4. Produtos
--    { ref, name, sku, price, cost, stock, min_stock, unit, ncm, cest,
--      barcode, origin, active, category }
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.bling_import_products(p_rows jsonb)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_org uuid := public.bling_import_begin();
    v_row jsonb;
    v_sku text;
    v_count integer := 0;
BEGIN
    FOR v_row IN SELECT * FROM jsonb_array_elements(p_rows) LOOP
        CONTINUE WHEN EXISTS (
            SELECT 1 FROM public.products WHERE organization_id = v_org AND import_ref = v_row ->> 'ref'
        );

        v_sku := nullif(btrim(v_row ->> 'sku'), '');

        -- Mesmo código já cadastrado (ex.: importado antes à mão): só liga ao Bling.
        IF v_sku IS NOT NULL AND EXISTS (SELECT 1 FROM public.products WHERE organization_id = v_org AND sku = v_sku) THEN
            UPDATE public.products SET import_ref = coalesce(import_ref, v_row ->> 'ref')
            WHERE organization_id = v_org AND sku = v_sku;
            CONTINUE;
        END IF;

        INSERT INTO public.products (
            organization_id, user_id, name, sku, price, cost_price, stock, min_stock,
            unit, ncm, cest, barcode, origin, status, category_id, import_ref
        ) VALUES (
            v_org, auth.uid(),
            left(v_row ->> 'name', 200),
            coalesce(v_sku, 'BLING-' || (v_row ->> 'ref')),
            greatest(coalesce((v_row ->> 'price')::numeric, 0), 0),
            greatest(coalesce((v_row ->> 'cost')::numeric, 0), 0),
            greatest(coalesce((v_row ->> 'stock')::integer, 0), 0),
            greatest(coalesce((v_row ->> 'min_stock')::integer, 0), 0),
            coalesce(nullif(v_row ->> 'unit', ''), 'UN'),
            nullif(v_row ->> 'ncm', ''),
            nullif(v_row ->> 'cest', ''),
            nullif(v_row ->> 'barcode', ''),
            coalesce((v_row ->> 'origin')::integer, 0),
            CASE WHEN (v_row ->> 'active')::boolean THEN 'active' ELSE 'inactive' END,
            public.bling_category_path(v_org, v_row ->> 'category'),
            v_row ->> 'ref'
        );
        v_count := v_count + 1;
    END LOOP;

    RETURN v_count;
END;
$$;

-- ------------------------------------------------------------
-- 5. Clientes
--    { ref, name, document, email, phone, address, number, complement,
--      neighborhood, city, state, zip_code, state_registration, notes }
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.bling_import_customers(p_rows jsonb)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_org uuid := public.bling_import_begin();
    v_count integer;
BEGIN
    INSERT INTO public.customers (
        organization_id, user_id, name, document, email, phone, address, number, complement,
        neighborhood, city, state, zip_code, state_registration, ie_status, notes, import_ref
    )
    SELECT
        v_org, auth.uid(),
        left(r ->> 'name', 200),
        nullif(r ->> 'document', ''),
        nullif(r ->> 'email', ''),
        nullif(r ->> 'phone', ''),
        nullif(r ->> 'address', ''),
        nullif(r ->> 'number', ''),
        nullif(r ->> 'complement', ''),
        nullif(r ->> 'neighborhood', ''),
        nullif(r ->> 'city', ''),
        nullif(r ->> 'state', ''),
        nullif(r ->> 'zip_code', ''),
        nullif(r ->> 'state_registration', ''),
        CASE WHEN nullif(r ->> 'state_registration', '') IS NULL THEN 'non_contributor' ELSE 'contributor' END,
        nullif(r ->> 'notes', ''),
        r ->> 'ref'
    FROM jsonb_array_elements(p_rows) r
    ON CONFLICT (organization_id, import_ref) WHERE import_ref IS NOT NULL DO NOTHING;

    GET DIAGNOSTICS v_count = ROW_COUNT;
    RETURN v_count;
END;
$$;

-- ------------------------------------------------------------
-- 6. Fornecedores  { ref, name, document, email, phone, address, number,
--                    complement, neighborhood, city, state, zip_code, notes }
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.bling_import_suppliers(p_rows jsonb)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_org uuid := public.bling_import_begin();
    v_count integer;
BEGIN
    INSERT INTO public.suppliers (
        organization_id, user_id, name, document, email, phone, address, number, complement,
        neighborhood, city, state, zip_code, notes, import_ref
    )
    SELECT
        v_org, auth.uid(), left(r ->> 'name', 200),
        nullif(r ->> 'document', ''), nullif(r ->> 'email', ''), nullif(r ->> 'phone', ''),
        nullif(r ->> 'address', ''), nullif(r ->> 'number', ''), nullif(r ->> 'complement', ''),
        nullif(r ->> 'neighborhood', ''), nullif(r ->> 'city', ''), nullif(r ->> 'state', ''),
        nullif(r ->> 'zip_code', ''), nullif(r ->> 'notes', ''), r ->> 'ref'
    FROM jsonb_array_elements(p_rows) r
    WHERE NOT EXISTS (
        SELECT 1 FROM public.suppliers s
        WHERE s.organization_id = v_org
          AND (s.import_ref = r ->> 'ref'
               OR (nullif(r ->> 'document', '') IS NOT NULL AND s.document = r ->> 'document')
               OR lower(btrim(s.name)) = lower(btrim(r ->> 'name')))
    )
    ON CONFLICT (organization_id, import_ref) WHERE import_ref IS NOT NULL DO NOTHING;

    GET DIAGNOSTICS v_count = ROW_COUNT;
    RETURN v_count;
END;
$$;

-- ------------------------------------------------------------
-- 7. Pedidos de venda (histórico)
--    { ref, date, customer_document, customer_name, payment_method,
--      payment_status, discount, shipping, total, notes,
--      items: [{ name, sku, quantity, unit_price, total }] }
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.bling_import_orders(p_rows jsonb)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_org uuid := public.bling_import_begin();
    v_row jsonb;
    v_order_id uuid;
    v_date timestamptz;
    v_subtotal numeric;
    v_count integer := 0;
BEGIN
    FOR v_row IN SELECT * FROM jsonb_array_elements(p_rows) LOOP
        CONTINUE WHEN EXISTS (
            SELECT 1 FROM public.orders WHERE organization_id = v_org AND import_ref = v_row ->> 'ref'
        );

        v_date := ((v_row ->> 'date') || ' 12:00:00-03')::timestamptz;
        SELECT coalesce(sum(greatest((i ->> 'total')::numeric, 0)), 0) INTO v_subtotal
        FROM jsonb_array_elements(v_row -> 'items') i;

        INSERT INTO public.orders (
            organization_id, user_id, customer_id, status, payment_status, payment_method,
            subtotal, discount, shipping, total, notes, created_at, updated_at, import_ref
        ) VALUES (
            v_org, auth.uid(),
            public.bling_find_customer(v_org, v_row ->> 'customer_document', v_row ->> 'customer_name'),
            'completed',
            coalesce(nullif(v_row ->> 'payment_status', ''), 'paid'),
            nullif(v_row ->> 'payment_method', ''),
            v_subtotal,
            greatest(coalesce((v_row ->> 'discount')::numeric, 0), 0),
            greatest(coalesce((v_row ->> 'shipping')::numeric, 0), 0),
            greatest(coalesce((v_row ->> 'total')::numeric, 0), 0),
            nullif(v_row ->> 'notes', ''),
            v_date, v_date,
            v_row ->> 'ref'
        )
        RETURNING id INTO v_order_id;

        INSERT INTO public.order_items (
            organization_id, order_id, product_id, product_name, sku,
            quantity, unit_price, total_price, created_at
        )
        SELECT
            v_org, v_order_id,
            public.bling_find_product(v_org, i ->> 'sku', i ->> 'name'),
            left(coalesce(nullif(i ->> 'name', ''), 'Produto'), 200),
            nullif(i ->> 'sku', ''),
            greatest(coalesce((i ->> 'quantity')::integer, 1), 1),
            greatest(coalesce((i ->> 'unit_price')::numeric, 0), 0),
            greatest(coalesce((i ->> 'total')::numeric, 0), 0),
            v_date
        FROM jsonb_array_elements(v_row -> 'items') i;

        v_count := v_count + 1;
    END LOOP;

    RETURN v_count;
END;
$$;

-- ------------------------------------------------------------
-- 8. Contas (caixas e bancos) e categorias de despesa
--    p_accounts: [{ name, type }]   p_categories: [{ name, type }]
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.bling_import_finance_setup(p_accounts jsonb, p_categories jsonb)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_org uuid := public.bling_import_begin();
    v_count integer := 0;
    v_added integer;
BEGIN
    INSERT INTO public.finance_accounts (organization_id, user_id, name, type, initial_balance, current_balance, is_active)
    SELECT DISTINCT ON (lower(btrim(a ->> 'name')))
        v_org, auth.uid(), left(btrim(a ->> 'name'), 100), a ->> 'type', 0, 0, true
    FROM jsonb_array_elements(p_accounts) a
    WHERE nullif(btrim(a ->> 'name'), '') IS NOT NULL
      AND NOT EXISTS (
          SELECT 1 FROM public.finance_accounts f
          WHERE f.organization_id = v_org AND lower(btrim(f.name)) = lower(btrim(a ->> 'name'))
      );
    GET DIAGNOSTICS v_added = ROW_COUNT;
    v_count := v_count + v_added;

    INSERT INTO public.finance_categories (organization_id, user_id, name, type, is_active)
    SELECT DISTINCT ON (lower(btrim(c ->> 'name')), c ->> 'type')
        v_org, auth.uid(), left(btrim(c ->> 'name'), 100), c ->> 'type', true
    FROM jsonb_array_elements(p_categories) c
    WHERE nullif(btrim(c ->> 'name'), '') IS NOT NULL
      AND NOT EXISTS (
          SELECT 1 FROM public.finance_categories f
          WHERE f.organization_id = v_org AND f.type = c ->> 'type'
            AND lower(btrim(f.name)) = lower(btrim(c ->> 'name'))
      );
    GET DIAGNOSTICS v_added = ROW_COUNT;

    RETURN v_count + v_added;
END;
$$;

-- ------------------------------------------------------------
-- 9. Contas a receber e a pagar (uma parcela cada)
--    { ref, description, person_document, person_name, order_ref, category,
--      account, due_date, amount, paid_amount, paid_at, status,
--      payment_method, notes }
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.bling_import_receivables(p_rows jsonb)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_org uuid := public.bling_import_begin();
    v_row jsonb;
    v_id uuid;
    v_count integer := 0;
BEGIN
    FOR v_row IN SELECT * FROM jsonb_array_elements(p_rows) LOOP
        CONTINUE WHEN EXISTS (
            SELECT 1 FROM public.accounts_receivable WHERE organization_id = v_org AND import_ref = v_row ->> 'ref'
        );

        INSERT INTO public.accounts_receivable (
            organization_id, user_id, customer_id, order_id, description, category_id,
            total_amount, status, notes, import_ref
        ) VALUES (
            v_org, auth.uid(),
            public.bling_find_customer(v_org, v_row ->> 'person_document', v_row ->> 'person_name'),
            (SELECT id FROM public.orders WHERE organization_id = v_org AND import_ref = v_row ->> 'order_ref'),
            left(v_row ->> 'description', 200),
            (SELECT id FROM public.finance_categories
             WHERE organization_id = v_org AND type = 'income' AND lower(btrim(name)) = lower(btrim(v_row ->> 'category'))
             LIMIT 1),
            (v_row ->> 'amount')::numeric,
            v_row ->> 'status',
            nullif(v_row ->> 'notes', ''),
            v_row ->> 'ref'
        )
        RETURNING id INTO v_id;

        INSERT INTO public.accounts_receivable_installments (
            organization_id, receivable_id, installment_number, due_date, amount, paid_amount,
            status, payment_method, paid_at, financial_account_id
        ) VALUES (
            v_org, v_id, 1, (v_row ->> 'due_date')::date, (v_row ->> 'amount')::numeric,
            coalesce((v_row ->> 'paid_amount')::numeric, 0), v_row ->> 'status',
            nullif(v_row ->> 'payment_method', ''),
            ((nullif(v_row ->> 'paid_at', '')) || ' 12:00:00-03')::timestamptz,
            (SELECT id FROM public.finance_accounts
             WHERE organization_id = v_org AND lower(btrim(name)) = lower(btrim(v_row ->> 'account')) LIMIT 1)
        );
        v_count := v_count + 1;
    END LOOP;

    RETURN v_count;
END;
$$;

CREATE OR REPLACE FUNCTION public.bling_import_payables(p_rows jsonb)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_org uuid := public.bling_import_begin();
    v_row jsonb;
    v_id uuid;
    v_count integer := 0;
BEGIN
    FOR v_row IN SELECT * FROM jsonb_array_elements(p_rows) LOOP
        CONTINUE WHEN EXISTS (
            SELECT 1 FROM public.accounts_payable WHERE organization_id = v_org AND import_ref = v_row ->> 'ref'
        );

        INSERT INTO public.accounts_payable (
            organization_id, user_id, description, category_id, total_amount, status, notes, import_ref
        ) VALUES (
            v_org, auth.uid(),
            left(v_row ->> 'description', 200),
            (SELECT id FROM public.finance_categories
             WHERE organization_id = v_org AND type = 'expense' AND lower(btrim(name)) = lower(btrim(v_row ->> 'category'))
             LIMIT 1),
            (v_row ->> 'amount')::numeric,
            v_row ->> 'status',
            nullif(v_row ->> 'notes', ''),
            v_row ->> 'ref'
        )
        RETURNING id INTO v_id;

        INSERT INTO public.accounts_payable_installments (
            organization_id, payable_id, installment_number, due_date, amount, paid_amount,
            status, payment_method, paid_at, financial_account_id
        ) VALUES (
            v_org, v_id, 1, (v_row ->> 'due_date')::date, (v_row ->> 'amount')::numeric,
            coalesce((v_row ->> 'paid_amount')::numeric, 0), v_row ->> 'status',
            nullif(v_row ->> 'payment_method', ''),
            ((nullif(v_row ->> 'paid_at', '')) || ' 12:00:00-03')::timestamptz,
            (SELECT id FROM public.finance_accounts
             WHERE organization_id = v_org AND lower(btrim(name)) = lower(btrim(v_row ->> 'account')) LIMIT 1)
        );
        v_count := v_count + 1;
    END LOOP;

    RETURN v_count;
END;
$$;

-- ------------------------------------------------------------
-- 10. Compras recebidas (histórico, sem mexer no estoque)
--     { ref, number, date, supplier_document, supplier_name, total, notes,
--       items: [{ name, sku, quantity, unit_cost, total }] }
--     Item sem produto cadastrado é ignorado; compra sem item, também.
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.bling_import_purchases(p_rows jsonb)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_org uuid := public.bling_import_begin();
    v_row jsonb;
    v_supplier uuid;
    v_purchase uuid;
    v_number integer;
    v_count integer := 0;
BEGIN
    FOR v_row IN SELECT * FROM jsonb_array_elements(p_rows) LOOP
        CONTINUE WHEN EXISTS (
            SELECT 1 FROM public.purchases WHERE organization_id = v_org AND import_ref = v_row ->> 'ref'
        );
        CONTINUE WHEN NOT EXISTS (
            SELECT 1 FROM jsonb_array_elements(v_row -> 'items') i
            WHERE public.bling_find_product(v_org, i ->> 'sku', i ->> 'name') IS NOT NULL
        );

        SELECT id INTO v_supplier FROM public.suppliers
        WHERE organization_id = v_org
          AND ((nullif(v_row ->> 'supplier_document', '') IS NOT NULL AND document = v_row ->> 'supplier_document')
               OR lower(btrim(name)) = lower(btrim(v_row ->> 'supplier_name')))
        ORDER BY (document = v_row ->> 'supplier_document') DESC NULLS LAST
        LIMIT 1;

        IF v_supplier IS NULL THEN
            INSERT INTO public.suppliers (organization_id, user_id, name, document)
            VALUES (v_org, auth.uid(), left(coalesce(nullif(v_row ->> 'supplier_name', ''), 'Fornecedor do Bling'), 200),
                    nullif(v_row ->> 'supplier_document', ''))
            RETURNING id INTO v_supplier;
        END IF;

        v_number := (v_row ->> 'number')::integer;
        IF EXISTS (SELECT 1 FROM public.purchases WHERE organization_id = v_org AND number = v_number) THEN
            SELECT coalesce(max(number), 0) + 1 INTO v_number FROM public.purchases WHERE organization_id = v_org;
        END IF;

        INSERT INTO public.purchases (
            organization_id, user_id, supplier_id, number, purchase_date, total, installments,
            notes, created_at, updated_at, import_ref
        ) VALUES (
            v_org, auth.uid(), v_supplier, v_number, (v_row ->> 'date')::date,
            greatest(coalesce((v_row ->> 'total')::numeric, 0), 0), 1,
            nullif(v_row ->> 'notes', ''),
            ((v_row ->> 'date') || ' 12:00:00-03')::timestamptz,
            ((v_row ->> 'date') || ' 12:00:00-03')::timestamptz,
            v_row ->> 'ref'
        )
        RETURNING id INTO v_purchase;
        v_supplier := NULL;

        INSERT INTO public.purchase_items (organization_id, purchase_id, product_id, quantity, unit_cost, total)
        SELECT v_org, v_purchase, p.product_id,
               greatest(coalesce((p.item ->> 'quantity')::integer, 1), 1),
               greatest(coalesce((p.item ->> 'unit_cost')::numeric, 0), 0),
               greatest(coalesce((p.item ->> 'total')::numeric, 0), 0)
        FROM (
            SELECT i AS item, public.bling_find_product(v_org, i ->> 'sku', i ->> 'name') AS product_id
            FROM jsonb_array_elements(v_row -> 'items') i
        ) p
        WHERE p.product_id IS NOT NULL;

        v_count := v_count + 1;
    END LOOP;

    RETURN v_count;
END;
$$;

DO $$
DECLARE
    v_fn text;
BEGIN
    FOREACH v_fn IN ARRAY ARRAY[
        'bling_import_products(jsonb)', 'bling_import_customers(jsonb)', 'bling_import_suppliers(jsonb)',
        'bling_import_orders(jsonb)', 'bling_import_finance_setup(jsonb, jsonb)',
        'bling_import_receivables(jsonb)', 'bling_import_payables(jsonb)', 'bling_import_purchases(jsonb)'
    ] LOOP
        EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC', v_fn);
        EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', v_fn);
    END LOOP;
END
$$;

COMMIT;
