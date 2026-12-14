-- ============================================================
-- 047_sales_channel_fees_shipping.sql
-- Nexo Gestão
--
--   1. orders.sales_channel: onde a venda aconteceu (loja, WhatsApp,
--      Shopee...). Relatório "Vendas por canal".
--   2. products: marca, peso (kg) e medidas (cm), para frete e marketplaces.
--   3. payment_method_fees: taxa (% + fixa) de cada forma de pagamento,
--      descontada como estimativa na DRE.
--   4. bling_import_product_details: preenche marca, peso e medidas dos
--      produtos que vieram do Bling.
--
-- Rode depois da 046.
-- ============================================================

BEGIN;

-- 1. Canal de venda
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS sales_channel text;
ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_sales_channel_check;
ALTER TABLE public.orders ADD CONSTRAINT orders_sales_channel_check CHECK (
    sales_channel IS NULL OR sales_channel IN
        ('store', 'whatsapp', 'site', 'instagram', 'mercado_livre', 'shopee', 'tiktok', 'other')
);
CREATE INDEX IF NOT EXISTS orders_org_channel_idx ON public.orders (organization_id, sales_channel);

-- Vendas do PDV são da loja física.
UPDATE public.orders SET sales_channel = 'store'
WHERE sales_channel IS NULL AND pos_session_id IS NOT NULL;

CREATE OR REPLACE FUNCTION public.orders_default_channel()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    IF NEW.sales_channel IS NULL AND NEW.pos_session_id IS NOT NULL THEN
        NEW.sales_channel := 'store';
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS orders_default_channel ON public.orders;
CREATE TRIGGER orders_default_channel
    BEFORE INSERT ON public.orders
    FOR EACH ROW EXECUTE FUNCTION public.orders_default_channel();

-- 2. Marca, peso e medidas
ALTER TABLE public.products
    ADD COLUMN IF NOT EXISTS brand text,
    ADD COLUMN IF NOT EXISTS weight_kg numeric(10,3) NOT NULL DEFAULT 0 CHECK (weight_kg >= 0),
    ADD COLUMN IF NOT EXISTS width_cm numeric(8,1) NOT NULL DEFAULT 0 CHECK (width_cm >= 0),
    ADD COLUMN IF NOT EXISTS height_cm numeric(8,1) NOT NULL DEFAULT 0 CHECK (height_cm >= 0),
    ADD COLUMN IF NOT EXISTS length_cm numeric(8,1) NOT NULL DEFAULT 0 CHECK (length_cm >= 0);

-- 3. Taxas das formas de pagamento
CREATE TABLE IF NOT EXISTS public.payment_method_fees (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    method text NOT NULL,
    fee_percent numeric(5,2) NOT NULL DEFAULT 0 CHECK (fee_percent BETWEEN 0 AND 50),
    fee_fixed numeric(8,2) NOT NULL DEFAULT 0 CHECK (fee_fixed BETWEEN 0 AND 100),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (organization_id, method)
);

ALTER TABLE public.payment_method_fees ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Members can view payment fees" ON public.payment_method_fees;
CREATE POLICY "Members can view payment fees"
ON public.payment_method_fees FOR SELECT TO authenticated
USING (organization_id = public.get_user_organization_id());

DROP POLICY IF EXISTS "Finance can create payment fees" ON public.payment_method_fees;
CREATE POLICY "Finance can create payment fees"
ON public.payment_method_fees FOR INSERT TO authenticated
WITH CHECK (organization_id = public.get_user_organization_id() AND public.has_permission('finance', 'edit'));

DROP POLICY IF EXISTS "Finance can update payment fees" ON public.payment_method_fees;
CREATE POLICY "Finance can update payment fees"
ON public.payment_method_fees FOR UPDATE TO authenticated
USING (organization_id = public.get_user_organization_id() AND public.has_permission('finance', 'edit'))
WITH CHECK (organization_id = public.get_user_organization_id());

GRANT SELECT, INSERT, UPDATE ON public.payment_method_fees TO authenticated;

-- 4. Marca, peso e medidas dos produtos do Bling (só preenche o que está vazio)
--    { ref, brand, weight_kg, width_cm, height_cm, length_cm }
CREATE OR REPLACE FUNCTION public.bling_import_product_details(p_rows jsonb)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_org uuid := public.bling_import_begin();
    v_count integer;
BEGIN
    UPDATE public.products p
    SET brand = coalesce(p.brand, nullif(left(btrim(r ->> 'brand'), 60), '')),
        weight_kg = CASE WHEN p.weight_kg = 0 THEN least(greatest(coalesce((r ->> 'weight_kg')::numeric, 0), 0), 1000) ELSE p.weight_kg END,
        width_cm = CASE WHEN p.width_cm = 0 THEN least(greatest(coalesce((r ->> 'width_cm')::numeric, 0), 0), 500) ELSE p.width_cm END,
        height_cm = CASE WHEN p.height_cm = 0 THEN least(greatest(coalesce((r ->> 'height_cm')::numeric, 0), 0), 500) ELSE p.height_cm END,
        length_cm = CASE WHEN p.length_cm = 0 THEN least(greatest(coalesce((r ->> 'length_cm')::numeric, 0), 0), 500) ELSE p.length_cm END
    FROM jsonb_array_elements(p_rows) r
    WHERE p.organization_id = v_org AND p.import_ref = r ->> 'ref';

    GET DIAGNOSTICS v_count = ROW_COUNT;
    RETURN v_count;
END;
$$;

REVOKE ALL ON FUNCTION public.bling_import_product_details(jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.bling_import_product_details(jsonb) TO authenticated;

COMMIT;
