-- ============================================================
-- 052_bling_invoices_history.sql
-- Nexo Gestão
--
-- Notas do backup do Bling (nfe.zip):
--   1. Notas emitidas pela empresa entram em "Notas fiscais" só para
--      consulta (provider = 'bling'): número, série, chave, cliente, valor,
--      itens e o XML original (para baixar e para o fechamento do mês).
--      Ficam ligadas ao pedido do Bling quando cliente, dia e valor batem.
--      As canceladas no Bling entram como canceladas.
--   2. Notas de fornecedores viram compras (histórico, sem mexer no
--      estoque). Produto que não existe é cadastrado inativo ("revise").
--      Nota que já veio como compra na planilha do Bling (mesmo
--      fornecedor, valor e data próxima) não se repete.
--
-- Rode depois da 051.
-- ============================================================

BEGIN;

ALTER TABLE public.fiscal_documents
    ADD COLUMN IF NOT EXISTS import_ref text,
    ADD COLUMN IF NOT EXISTS xml_content text;

CREATE UNIQUE INDEX IF NOT EXISTS fiscal_documents_import_ref_key
    ON public.fiscal_documents (organization_id, import_ref) WHERE import_ref IS NOT NULL;

-- O histórico de alterações não grava as notas importadas (seriam 1.000 linhas com o XML inteiro).
DROP TRIGGER IF EXISTS audit_log ON public.fiscal_documents;
CREATE TRIGGER audit_log
AFTER INSERT OR UPDATE OR DELETE ON public.fiscal_documents
FOR EACH ROW WHEN (NOT public.is_importing())
EXECUTE FUNCTION public.write_audit_log();

-- ------------------------------------------------------------
-- 1. Notas emitidas pela empresa
--    { ref, key, model, series, number, issued_at, total, recipient_name,
--      recipient_document, protocol, status, payload, xml }
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.bling_import_fiscal_documents(p_rows jsonb)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_org uuid := public.bling_import_begin();
    v_row jsonb;
    v_issued timestamptz;
    v_order uuid;
    v_count integer := 0;
BEGIN
    FOR v_row IN SELECT * FROM jsonb_array_elements(p_rows) LOOP
        CONTINUE WHEN EXISTS (
            SELECT 1 FROM public.fiscal_documents WHERE organization_id = v_org AND import_ref = v_row ->> 'ref'
        );
        -- Número já usado (ex.: a mesma nota emitida pelo Nexo): não duplica.
        CONTINUE WHEN EXISTS (
            SELECT 1 FROM public.fiscal_documents
            WHERE organization_id = v_org AND model = v_row ->> 'model' AND environment = 'production'
              AND series = (v_row ->> 'series')::integer AND number = (v_row ->> 'number')::integer
        );

        v_issued := (v_row ->> 'issued_at')::timestamptz;

        -- Pedido do Bling do mesmo cliente, no mesmo dia e com o mesmo valor (e ainda sem nota).
        SELECT o.id INTO v_order
        FROM public.orders o
        LEFT JOIN public.customers c ON c.id = o.customer_id
        WHERE o.organization_id = v_org AND o.import_ref IS NOT NULL
          AND o.total = (v_row ->> 'total')::numeric
          AND (o.created_at AT TIME ZONE 'America/Sao_Paulo')::date = (v_issued AT TIME ZONE 'America/Sao_Paulo')::date
          AND (
              (nullif(v_row ->> 'recipient_document', '') IS NOT NULL AND c.document = v_row ->> 'recipient_document')
              OR lower(btrim(c.name)) = lower(btrim(v_row ->> 'recipient_name'))
          )
          AND NOT EXISTS (SELECT 1 FROM public.fiscal_documents d WHERE d.order_id = o.id)
        ORDER BY o.created_at
        LIMIT 1;

        INSERT INTO public.fiscal_documents (
            organization_id, user_id, order_id, model, environment, series, number, status,
            recipient_name, recipient_document, total, payload, access_key, protocol, provider,
            status_reason, issued_at, cancelled_at, created_at, updated_at, import_ref, xml_content
        ) VALUES (
            v_org, auth.uid(), v_order,
            CASE WHEN v_row ->> 'model' = 'nfce' THEN 'nfce' ELSE 'nfe' END,
            'production',
            (v_row ->> 'series')::integer,
            (v_row ->> 'number')::integer,
            CASE WHEN v_row ->> 'status' = 'cancelled' THEN 'cancelled' ELSE 'authorized' END,
            nullif(left(v_row ->> 'recipient_name', 200), ''),
            nullif(v_row ->> 'recipient_document', ''),
            greatest(coalesce((v_row ->> 'total')::numeric, 0), 0),
            coalesce(v_row -> 'payload', '{}'::jsonb),
            nullif(v_row ->> 'key', ''),
            nullif(v_row ->> 'protocol', ''),
            'bling',
            'Nota emitida pelo Bling (importada só para consulta).',
            v_issued,
            CASE WHEN v_row ->> 'status' = 'cancelled' THEN v_issued END,
            v_issued, v_issued,
            v_row ->> 'ref',
            v_row ->> 'xml'
        );
        v_order := NULL;
        v_count := v_count + 1;
    END LOOP;

    RETURN v_count;
END;
$$;

-- ------------------------------------------------------------
-- 2. Notas de fornecedores → compras
--    { ref, number, date, supplier_document, supplier_name, total,
--      items: [{ code, name, barcode, ncm, unit, quantity, unit_cost }] }
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.bling_supplier_invoice_product(p_org uuid, p_item jsonb)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_id uuid;
    v_barcode text := nullif(p_item ->> 'barcode', '');
    v_unit text := upper(regexp_replace(coalesce(p_item ->> 'unit', ''), '[^A-Za-z0-9]', '', 'g'));
BEGIN
    IF v_barcode IS NOT NULL AND v_barcode !~ '^([0-9]{8}|[0-9]{12,14})$' THEN
        v_barcode := NULL;
    END IF;

    SELECT id INTO v_id FROM public.products
    WHERE organization_id = p_org AND v_barcode IS NOT NULL AND barcode = v_barcode
    LIMIT 1;
    IF v_id IS NOT NULL THEN RETURN v_id; END IF;

    SELECT id INTO v_id FROM public.products
    WHERE organization_id = p_org AND lower(btrim(name)) = lower(btrim(p_item ->> 'name'))
    ORDER BY (status = 'active') DESC
    LIMIT 1;
    IF v_id IS NOT NULL THEN RETURN v_id; END IF;

    -- Não existe: cadastra inativo (insumo, embalagem ou produto novo; a pessoa revisa depois).
    INSERT INTO public.products (
        organization_id, user_id, name, sku, price, cost_price, stock, min_stock, unit, ncm, barcode, origin, status
    ) VALUES (
        p_org, auth.uid(),
        left(coalesce(nullif(btrim(p_item ->> 'name'), ''), 'Produto da nota do fornecedor'), 200),
        'NF-' || left(md5(coalesce(p_item ->> 'name', '') || coalesce(p_item ->> 'code', '')), 10),
        0,
        greatest(coalesce((p_item ->> 'unit_cost')::numeric, 0), 0),
        0, 0,
        CASE WHEN v_unit ~ '^[A-Z0-9]{1,6}$' THEN v_unit ELSE 'UN' END,
        CASE WHEN coalesce(p_item ->> 'ncm', '') ~ '^[0-9]{8}$' THEN p_item ->> 'ncm' END,
        CASE WHEN v_barcode IS NOT NULL AND NOT EXISTS (
            SELECT 1 FROM public.products WHERE organization_id = p_org AND barcode = v_barcode
        ) THEN v_barcode END,
        0,
        'inactive'
    )
    ON CONFLICT DO NOTHING
    RETURNING id INTO v_id;

    -- Mesmo nome e código de outra nota no mesmo lote: usa o que já foi criado.
    IF v_id IS NULL THEN
        SELECT id INTO v_id FROM public.products
        WHERE organization_id = p_org
          AND sku = 'NF-' || left(md5(coalesce(p_item ->> 'name', '') || coalesce(p_item ->> 'code', '')), 10);
    END IF;
    RETURN v_id;
END;
$$;

REVOKE ALL ON FUNCTION public.bling_supplier_invoice_product(uuid, jsonb) FROM PUBLIC;

CREATE OR REPLACE FUNCTION public.bling_import_supplier_invoices(p_rows jsonb)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_org uuid := public.bling_import_begin();
    v_row jsonb;
    v_item jsonb;
    v_product uuid;
    v_supplier uuid;
    v_purchase uuid;
    v_number integer;
    v_date date;
    v_total numeric;
    v_count integer := 0;
BEGIN
    FOR v_row IN SELECT * FROM jsonb_array_elements(p_rows) LOOP
        CONTINUE WHEN EXISTS (
            SELECT 1 FROM public.purchases WHERE organization_id = v_org AND import_ref = v_row ->> 'ref'
        );
        CONTINUE WHEN jsonb_array_length(coalesce(v_row -> 'items', '[]'::jsonb)) = 0;

        v_date := (v_row ->> 'date')::date;
        v_total := greatest(coalesce((v_row ->> 'total')::numeric, 0), 0);

        SELECT id INTO v_supplier FROM public.suppliers
        WHERE organization_id = v_org
          AND ((nullif(v_row ->> 'supplier_document', '') IS NOT NULL AND document = v_row ->> 'supplier_document')
               OR lower(btrim(name)) = lower(btrim(v_row ->> 'supplier_name')))
        ORDER BY (document = v_row ->> 'supplier_document') DESC NULLS LAST
        LIMIT 1;

        -- Já veio como compra na planilha do Bling (mesmo fornecedor, valor parecido, data próxima): pula.
        CONTINUE WHEN v_supplier IS NOT NULL AND EXISTS (
            SELECT 1 FROM public.purchases
            WHERE organization_id = v_org AND supplier_id = v_supplier
              AND abs(total - v_total) <= 1
              AND purchase_date BETWEEN v_date - 7 AND v_date + 7
        );

        IF v_supplier IS NULL THEN
            INSERT INTO public.suppliers (organization_id, user_id, name, document)
            VALUES (v_org, auth.uid(), left(coalesce(nullif(v_row ->> 'supplier_name', ''), 'Fornecedor'), 200),
                    nullif(v_row ->> 'supplier_document', ''))
            RETURNING id INTO v_supplier;
        END IF;

        SELECT coalesce(max(number), 0) + 1 INTO v_number FROM public.purchases WHERE organization_id = v_org;

        INSERT INTO public.purchases (
            organization_id, user_id, supplier_id, number, purchase_date, total, installments,
            notes, created_at, updated_at, import_ref
        ) VALUES (
            v_org, auth.uid(), v_supplier, v_number, v_date, v_total, 1,
            'Nota fiscal nº ' || coalesce(v_row ->> 'number', '?') || ' do fornecedor (backup do Bling).',
            (v_date::text || ' 12:00:00-03')::timestamptz, (v_date::text || ' 12:00:00-03')::timestamptz,
            v_row ->> 'ref'
        )
        RETURNING id INTO v_purchase;

        FOR v_item IN SELECT * FROM jsonb_array_elements(v_row -> 'items') LOOP
            v_product := public.bling_supplier_invoice_product(v_org, v_item);
            CONTINUE WHEN v_product IS NULL;
            INSERT INTO public.purchase_items (organization_id, purchase_id, product_id, quantity, unit_cost, total)
            VALUES (
                v_org, v_purchase,
                v_product,
                greatest(ceil(coalesce((v_item ->> 'quantity')::numeric, 1))::integer, 1),
                greatest(coalesce((v_item ->> 'unit_cost')::numeric, 0), 0),
                round(greatest(coalesce((v_item ->> 'unit_cost')::numeric, 0), 0)
                      * greatest(coalesce((v_item ->> 'quantity')::numeric, 1), 0), 2)
            );
        END LOOP;

        v_supplier := NULL;
        v_count := v_count + 1;
    END LOOP;

    RETURN v_count;
END;
$$;

REVOKE ALL ON FUNCTION public.bling_import_fiscal_documents(jsonb) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.bling_import_supplier_invoices(jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.bling_import_fiscal_documents(jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION public.bling_import_supplier_invoices(jsonb) TO authenticated;

COMMIT;
