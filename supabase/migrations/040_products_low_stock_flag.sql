-- Marca "estoque baixo" calculada pelo próprio banco, para a lista de produtos poder filtrar
-- (a API não compara duas colunas: stock <= min_stock).
-- Baixo = no estoque mínimo ou abaixo (zerado entra), a mesma regra do painel inicial.

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS is_low_stock boolean
  GENERATED ALWAYS AS (stock <= coalesce(min_stock, 0)) STORED;

CREATE INDEX IF NOT EXISTS products_low_stock_idx
  ON public.products (organization_id)
  WHERE is_low_stock;
