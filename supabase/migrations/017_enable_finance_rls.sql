-- ============================================================
-- 017_enable_finance_rls.sql
-- Liga o RLS nas tabelas do financeiro.
--
-- A migração 011 criou as policies por organization_id para estas
-- tabelas, mas nunca executou ENABLE ROW LEVEL SECURITY nelas.
-- Sem isso o Postgres ignora as policies e qualquer usuário logado
-- (de qualquer empresa) consegue ler e alterar estes dados pela API.
--
-- As funções SECURITY DEFINER (pagamentos, transferências, criação
-- de contas) continuam funcionando, pois rodam com o dono da função.
-- ============================================================

ALTER TABLE public.finance_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.finance_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.accounts_receivable ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.accounts_receivable_installments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.accounts_payable ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.accounts_payable_installments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cash_movements ENABLE ROW LEVEL SECURITY;

-- Tabelas de configuração da empresa (criadas fora das migrações).
ALTER TABLE IF EXISTS public.company_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.company_preferences ENABLE ROW LEVEL SECURITY;
