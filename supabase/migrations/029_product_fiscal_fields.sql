-- ============================================================
-- 029_product_fiscal_fields.sql
-- Nexo Gestão
--
-- Código de barras e dados fiscais do produto (primeiro passo
-- para a nota fiscal):
--   * barcode: código de barras (GTIN/EAN: 8, 12, 13 ou 14 números)
--   * ncm:     classificação fiscal do produto (8 números)
--   * cest:    código da substituição tributária (7 números, opcional)
--   * unit:    unidade de venda (UN, KG, L...)
--   * origin:  origem da mercadoria (0 = nacional ... 8)
--
-- Também corrige o SKU: passa a ser único por EMPRESA (antes era
-- por usuário, e duas pessoas da mesma empresa podiam repetir).
-- Pode rodar mais de uma vez sem problema.
-- ============================================================

BEGIN;

-- ------------------------------------------------------------
-- 1. Colunas
-- ------------------------------------------------------------
ALTER TABLE public.products
    ADD COLUMN IF NOT EXISTS barcode text,
    ADD COLUMN IF NOT EXISTS ncm text,
    ADD COLUMN IF NOT EXISTS cest text,
    ADD COLUMN IF NOT EXISTS unit text NOT NULL DEFAULT 'UN',
    ADD COLUMN IF NOT EXISTS origin smallint NOT NULL DEFAULT 0;

-- ------------------------------------------------------------
-- 2. Formatos aceitos
-- ------------------------------------------------------------
ALTER TABLE public.products DROP CONSTRAINT IF EXISTS products_barcode_format;
ALTER TABLE public.products
    ADD CONSTRAINT products_barcode_format
    CHECK (barcode IS NULL OR barcode ~ '^([0-9]{8}|[0-9]{12,14})$');

ALTER TABLE public.products DROP CONSTRAINT IF EXISTS products_ncm_format;
ALTER TABLE public.products
    ADD CONSTRAINT products_ncm_format
    CHECK (ncm IS NULL OR ncm ~ '^[0-9]{8}$');

ALTER TABLE public.products DROP CONSTRAINT IF EXISTS products_cest_format;
ALTER TABLE public.products
    ADD CONSTRAINT products_cest_format
    CHECK (cest IS NULL OR cest ~ '^[0-9]{7}$');

ALTER TABLE public.products DROP CONSTRAINT IF EXISTS products_unit_format;
ALTER TABLE public.products
    ADD CONSTRAINT products_unit_format
    CHECK (unit ~ '^[A-Z0-9]{1,6}$');

ALTER TABLE public.products DROP CONSTRAINT IF EXISTS products_origin_range;
ALTER TABLE public.products
    ADD CONSTRAINT products_origin_range
    CHECK (origin BETWEEN 0 AND 8);

-- ------------------------------------------------------------
-- 3. Código de barras único dentro da empresa
-- ------------------------------------------------------------
CREATE UNIQUE INDEX IF NOT EXISTS products_barcode_unique_per_org
    ON public.products (organization_id, barcode)
    WHERE barcode IS NOT NULL;

-- ------------------------------------------------------------
-- 4. SKU único por empresa (no lugar de por usuário)
-- ------------------------------------------------------------
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM public.products
        GROUP BY organization_id, sku
        HAVING count(*) > 1
    ) THEN
        RAISE NOTICE 'Há produtos com o mesmo SKU na mesma empresa. O SKU continua único por usuário até isso ser corrigido.';
    ELSE
        CREATE UNIQUE INDEX IF NOT EXISTS products_sku_unique_per_org
            ON public.products (organization_id, sku);
        ALTER TABLE public.products DROP CONSTRAINT IF EXISTS products_sku_unique_per_user;
    END IF;
END;
$$;

COMMIT;
