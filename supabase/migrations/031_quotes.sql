-- ============================================================
-- 031_quotes.sql
-- Nexo Gestão
--
-- Orçamentos: proposta de venda para o cliente, sem mexer no
-- estoque nem no financeiro. Quando o cliente aprova, vira pedido
-- (create_order_with_items: baixa o estoque e gera a conta a receber).
--
--   * quotes / quote_items: só leitura pelo app; gravação pelas funções
--   * create_quote, set_quote_status, convert_quote_to_order
--
-- Usa as permissões de pedidos (orders.view / orders.create).
-- Rode depois da 030. Pode rodar mais de uma vez sem problema.
-- ============================================================

BEGIN;

-- ------------------------------------------------------------
-- 1. Tabelas
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.quotes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    customer_id uuid NOT NULL REFERENCES public.customers(id) ON DELETE RESTRICT,

    number integer NOT NULL,
    status text NOT NULL DEFAULT 'open'
        CHECK (status IN ('open', 'approved', 'rejected', 'converted')),
    valid_until date,
    subtotal numeric(12, 2) NOT NULL DEFAULT 0 CHECK (subtotal >= 0),
    discount numeric(12, 2) NOT NULL DEFAULT 0 CHECK (discount >= 0),
    shipping numeric(12, 2) NOT NULL DEFAULT 0 CHECK (shipping >= 0),
    total numeric(12, 2) NOT NULL DEFAULT 0 CHECK (total >= 0),
    payment_method text,
    notes text,
    order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,

    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT quotes_number_unique UNIQUE (organization_id, number)
);

CREATE INDEX IF NOT EXISTS quotes_organization_created_idx
    ON public.quotes(organization_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.quote_items (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    quote_id uuid NOT NULL REFERENCES public.quotes(id) ON DELETE CASCADE,
    product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
    product_name text NOT NULL,
    sku text,
    quantity integer NOT NULL CHECK (quantity > 0),
    unit_price numeric(12, 2) NOT NULL CHECK (unit_price >= 0),
    total_price numeric(12, 2) NOT NULL CHECK (total_price >= 0),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS quote_items_quote_idx ON public.quote_items(quote_id);

GRANT SELECT ON public.quotes TO authenticated;
GRANT SELECT ON public.quote_items TO authenticated;

-- ------------------------------------------------------------
-- 2. Proteção entre empresas (RLS): só leitura da própria empresa
-- ------------------------------------------------------------
ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Members can view organization quotes" ON public.quotes;
CREATE POLICY "Members can view organization quotes"
ON public.quotes FOR SELECT TO authenticated
USING (
    organization_id = public.get_user_organization_id()
    AND public.has_permission('orders', 'view')
);

DROP POLICY IF EXISTS "Members can view organization quote items" ON public.quote_items;
CREATE POLICY "Members can view organization quote items"
ON public.quote_items FOR SELECT TO authenticated
USING (
    organization_id = public.get_user_organization_id()
    AND public.has_permission('orders', 'view')
);

-- ------------------------------------------------------------
-- 3. Criar orçamento (preço atual de cada produto)
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.create_quote(
    p_customer_id uuid,
    p_items jsonb,
    p_discount numeric DEFAULT 0,
    p_shipping numeric DEFAULT 0,
    p_payment_method text DEFAULT NULL,
    p_notes text DEFAULT NULL,
    p_valid_until date DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_user_id uuid := auth.uid();
    v_organization_id uuid := public.get_user_organization_id();
    v_quote_id uuid;
    v_number integer;
    v_item jsonb;
    v_quantity integer;
    v_product public.products%rowtype;
    v_subtotal numeric(12, 2) := 0;
    v_discount numeric(12, 2) := round(coalesce(p_discount, 0), 2);
    v_shipping numeric(12, 2) := round(coalesce(p_shipping, 0), 2);
BEGIN
    IF v_user_id IS NULL OR v_organization_id IS NULL THEN
        RAISE EXCEPTION 'Entre de novo no sistema.';
    END IF;

    IF NOT public.has_permission('orders', 'create') THEN
        RAISE EXCEPTION 'Você não tem permissão para fazer orçamentos.';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM public.customers WHERE id = p_customer_id AND organization_id = v_organization_id
    ) THEN
        RAISE EXCEPTION 'Cliente não encontrado.';
    END IF;

    IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
        RAISE EXCEPTION 'Adicione pelo menos um produto.';
    END IF;

    IF v_discount < 0 OR v_shipping < 0 THEN
        RAISE EXCEPTION 'Desconto e frete não podem ser negativos.';
    END IF;

    PERFORM pg_advisory_xact_lock(hashtext('quotes:' || v_organization_id::text));

    SELECT coalesce(max(number), 0) + 1 INTO v_number
    FROM public.quotes WHERE organization_id = v_organization_id;

    INSERT INTO public.quotes (
        organization_id, user_id, customer_id, number, valid_until,
        discount, shipping, payment_method, notes
    )
    VALUES (
        v_organization_id, v_user_id, p_customer_id, v_number, p_valid_until,
        v_discount, v_shipping, nullif(trim(coalesce(p_payment_method, '')), ''), nullif(trim(coalesce(p_notes, '')), '')
    )
    RETURNING id INTO v_quote_id;

    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
        v_quantity := (v_item ->> 'quantity')::integer;

        IF v_quantity IS NULL OR v_quantity <= 0 THEN
            RAISE EXCEPTION 'A quantidade de cada produto deve ser maior que zero.';
        END IF;

        SELECT * INTO v_product
        FROM public.products
        WHERE id = (v_item ->> 'productId')::uuid
          AND organization_id = v_organization_id;

        IF v_product.id IS NULL THEN
            RAISE EXCEPTION 'Produto não encontrado.';
        END IF;

        INSERT INTO public.quote_items (
            organization_id, quote_id, product_id, product_name, sku,
            quantity, unit_price, total_price
        )
        VALUES (
            v_organization_id, v_quote_id, v_product.id, v_product.name, v_product.sku,
            v_quantity, v_product.price, round(v_quantity * v_product.price, 2)
        );

        v_subtotal := v_subtotal + round(v_quantity * v_product.price, 2);
    END LOOP;

    IF v_discount > v_subtotal THEN
        RAISE EXCEPTION 'O desconto não pode ser maior que o valor dos produtos.';
    END IF;

    UPDATE public.quotes
    SET subtotal = v_subtotal,
        total = v_subtotal - v_discount + v_shipping
    WHERE id = v_quote_id;

    RETURN jsonb_build_object('quote_id', v_quote_id, 'number', v_number);
END;
$$;

REVOKE ALL ON FUNCTION public.create_quote(uuid, jsonb, numeric, numeric, text, text, date) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_quote(uuid, jsonb, numeric, numeric, text, text, date) TO authenticated;

-- ------------------------------------------------------------
-- 4. Aprovar / recusar / reabrir
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_quote_status(p_quote_id uuid, p_status text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_organization_id uuid := public.get_user_organization_id();
    v_current text;
BEGIN
    IF NOT public.has_permission('orders', 'create') THEN
        RAISE EXCEPTION 'Você não tem permissão para alterar orçamentos.';
    END IF;

    IF p_status NOT IN ('open', 'approved', 'rejected') THEN
        RAISE EXCEPTION 'Situação inválida.';
    END IF;

    SELECT status INTO v_current
    FROM public.quotes
    WHERE id = p_quote_id AND organization_id = v_organization_id
    FOR UPDATE;

    IF v_current IS NULL THEN
        RAISE EXCEPTION 'Orçamento não encontrado.';
    END IF;

    IF v_current = 'converted' THEN
        RAISE EXCEPTION 'Este orçamento já virou pedido.';
    END IF;

    UPDATE public.quotes SET status = p_status, updated_at = now() WHERE id = p_quote_id;
END;
$$;

REVOKE ALL ON FUNCTION public.set_quote_status(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_quote_status(uuid, text) TO authenticated;

-- ------------------------------------------------------------
-- 5. Transformar em pedido (baixa o estoque e gera a conta a receber)
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.convert_quote_to_order(p_quote_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_organization_id uuid := public.get_user_organization_id();
    v_quote public.quotes%rowtype;
    v_items jsonb;
    v_order_id uuid;
BEGIN
    IF NOT public.has_permission('orders', 'create') THEN
        RAISE EXCEPTION 'Você não tem permissão para criar pedidos.';
    END IF;

    SELECT * INTO v_quote
    FROM public.quotes
    WHERE id = p_quote_id AND organization_id = v_organization_id
    FOR UPDATE;

    IF v_quote.id IS NULL THEN
        RAISE EXCEPTION 'Orçamento não encontrado.';
    END IF;

    IF v_quote.status = 'converted' THEN
        RAISE EXCEPTION 'Este orçamento já virou pedido.';
    END IF;

    IF v_quote.status = 'rejected' THEN
        RAISE EXCEPTION 'Este orçamento foi recusado. Reabra antes de transformar em pedido.';
    END IF;

    SELECT jsonb_agg(jsonb_build_object('productId', product_id, 'quantity', quantity))
    INTO v_items
    FROM public.quote_items
    WHERE quote_id = v_quote.id AND product_id IS NOT NULL;

    IF v_items IS NULL THEN
        RAISE EXCEPTION 'Os produtos deste orçamento não existem mais.';
    END IF;

    v_order_id := public.create_order_with_items(
        v_quote.customer_id,
        v_items,
        v_quote.discount,
        v_quote.shipping,
        v_quote.payment_method,
        concat_ws(E'\n', 'Orçamento #' || v_quote.number, v_quote.notes)
    );

    UPDATE public.quotes
    SET status = 'converted', order_id = v_order_id, updated_at = now()
    WHERE id = v_quote.id;

    RETURN v_order_id;
END;
$$;

REVOKE ALL ON FUNCTION public.convert_quote_to_order(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.convert_quote_to_order(uuid) TO authenticated;

-- ------------------------------------------------------------
-- 6. Histórico de alterações
-- ------------------------------------------------------------
DROP TRIGGER IF EXISTS audit_log ON public.quotes;
CREATE TRIGGER audit_log
AFTER INSERT OR UPDATE OR DELETE ON public.quotes
FOR EACH ROW EXECUTE FUNCTION public.write_audit_log();

COMMIT;
