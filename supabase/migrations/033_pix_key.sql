-- ============================================================
-- 033_pix_key.sql
-- Chave PIX da empresa, usada para gerar o PIX "copia e cola"
-- com o valor do pedido, do orçamento ou da venda no caixa.
-- ============================================================

BEGIN;

ALTER TABLE public.company_profiles
    ADD COLUMN IF NOT EXISTS pix_key text;

COMMIT;
