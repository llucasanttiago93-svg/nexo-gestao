-- Limite de fiado por cliente (como o "limite de crédito" do Bling).
-- Vazio (NULL) = sem limite. O PDV não deixa vender fiado além do limite.

ALTER TABLE public.customers
  ADD COLUMN IF NOT EXISTS credit_limit numeric(12, 2)
  CHECK (credit_limit IS NULL OR credit_limit >= 0);

COMMENT ON COLUMN public.customers.credit_limit IS
  'Quanto o cliente pode ficar devendo no fiado. NULL = sem limite.';
