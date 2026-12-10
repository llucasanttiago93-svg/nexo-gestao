-- ============================================================
-- 020_plans_and_subscriptions.sql
-- Planos, módulos e assinatura de cada empresa (base do SaaS)
--
-- - modules: as áreas do sistema que podem ser vendidas separadas
-- - plans: os planos e seus limites
-- - plan_modules: quais módulos cada plano libera
-- - organization_subscriptions: o plano e a situação de cada empresa
-- - create_my_organization(): cria a empresa de quem se cadastrou
--   sozinho (sem convite), já com 14 dias de teste
--
-- Os preços são SUGESTÕES para começar: altere à vontade na tabela
-- plans. A cobrança automática (Asaas, Mercado Pago...) vem depois e
-- só vai atualizar organization_subscriptions.
--
-- As empresas que já existem recebem o plano Completo, ativo e sem
-- vencimento, para nada mudar no uso atual.
-- ============================================================

BEGIN;

-- ------------------------------------------------------------
-- 1. Módulos
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.modules (
    slug text PRIMARY KEY,
    name text NOT NULL,
    description text,
    sort_order integer NOT NULL DEFAULT 0
);

INSERT INTO public.modules (slug, name, description, sort_order) VALUES
    ('dashboard', 'Visão geral', 'Indicadores do negócio', 10),
    ('customers', 'Clientes', 'Cadastro de clientes', 20),
    ('products', 'Produtos', 'Cadastro de produtos e estoque', 30),
    ('orders', 'Pedidos', 'Pedidos de venda', 40),
    ('finance', 'Financeiro', 'Contas a pagar e receber, caixa e bancos', 50),
    ('reports', 'Relatórios', 'Relatórios comerciais, financeiros e DRE', 60),
    ('users', 'Equipe', 'Convites e permissões de usuários', 70),
    ('pos', 'Frente de caixa (PDV)', 'Vendas no balcão', 80),
    ('invoices', 'Nota fiscal', 'Emissão de NF-e e NFC-e', 90),
    ('marketplaces', 'Marketplaces', 'Mercado Livre, Shopee, Amazon e outros', 100),
    ('shipping', 'Envios', 'Frete e etiquetas', 110),
    ('ai', 'Assistente com IA', 'Perguntas e tarefas com inteligência artificial', 120)
ON CONFLICT (slug) DO UPDATE
SET name = EXCLUDED.name,
    description = EXCLUDED.description,
    sort_order = EXCLUDED.sort_order;

-- ------------------------------------------------------------
-- 2. Planos
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.plans (
    slug text PRIMARY KEY,
    name text NOT NULL,
    description text,
    price_cents integer NOT NULL DEFAULT 0 CHECK (price_cents >= 0),
    max_users integer,              -- null = sem limite
    max_products integer,           -- null = sem limite
    max_orders_per_month integer,   -- null = sem limite
    is_public boolean NOT NULL DEFAULT true,
    sort_order integer NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.plans
    (slug, name, description, price_cents, max_users, max_products, max_orders_per_month, sort_order)
VALUES
    ('essencial', 'Essencial', 'Para começar a vender organizado', 4990, 1, 300, 200, 10),
    ('profissional', 'Profissional', 'Vendas, financeiro e relatórios', 9990, 3, 3000, 2000, 20),
    ('completo', 'Completo', 'Tudo liberado, para crescer sem limites', 19990, 10, NULL, NULL, 30)
ON CONFLICT (slug) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.plan_modules (
    plan_slug text NOT NULL REFERENCES public.plans(slug) ON DELETE CASCADE,
    module_slug text NOT NULL REFERENCES public.modules(slug) ON DELETE CASCADE,
    PRIMARY KEY (plan_slug, module_slug)
);

INSERT INTO public.plan_modules (plan_slug, module_slug)
SELECT p.plan_slug, m.module_slug
FROM (VALUES
    ('essencial', ARRAY['dashboard', 'customers', 'products', 'orders']),
    ('profissional', ARRAY['dashboard', 'customers', 'products', 'orders', 'finance', 'reports', 'users', 'pos']),
    ('completo', ARRAY['dashboard', 'customers', 'products', 'orders', 'finance', 'reports', 'users',
                       'pos', 'invoices', 'marketplaces', 'shipping', 'ai'])
) AS p(plan_slug, modules)
CROSS JOIN LATERAL unnest(p.modules) AS m(module_slug)
ON CONFLICT DO NOTHING;

-- ------------------------------------------------------------
-- 3. Assinatura de cada empresa
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.organization_subscriptions (
    organization_id uuid PRIMARY KEY
        REFERENCES public.organizations(id) ON DELETE CASCADE,
    plan_slug text NOT NULL REFERENCES public.plans(slug),
    status text NOT NULL DEFAULT 'trialing'
        CHECK (status IN ('trialing', 'active', 'past_due', 'canceled')),
    trial_ends_at timestamptz,
    current_period_ends_at timestamptz,   -- null = sem vencimento
    -- Preenchidos pela integração de cobrança (fase seguinte).
    billing_provider text,
    billing_customer_id text,
    billing_subscription_id text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- Empresas que já existem: plano Completo ativo, sem vencimento.
INSERT INTO public.organization_subscriptions (organization_id, plan_slug, status)
SELECT o.id, 'completo', 'active'
FROM public.organizations o
ON CONFLICT (organization_id) DO NOTHING;

-- ------------------------------------------------------------
-- 4. Segurança (RLS)
--    Catálogo de planos e módulos: leitura para quem está logado.
--    Assinatura: cada empresa só lê a própria. Ninguém altera pelo
--    app: só funções do banco e a integração de cobrança.
-- ------------------------------------------------------------
ALTER TABLE public.modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plan_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_subscriptions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users can view modules" ON public.modules;
CREATE POLICY "Authenticated users can view modules"
ON public.modules FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can view plans" ON public.plans;
CREATE POLICY "Authenticated users can view plans"
ON public.plans FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can view plan modules" ON public.plan_modules;
CREATE POLICY "Authenticated users can view plan modules"
ON public.plan_modules FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Users can view their organization subscription" ON public.organization_subscriptions;
CREATE POLICY "Users can view their organization subscription"
ON public.organization_subscriptions FOR SELECT TO authenticated
USING (organization_id = public.get_user_organization_id());

-- ------------------------------------------------------------
-- 5. A empresa atual tem o módulo liberado?
--    Pronta para ser usada nas policies dos módulos novos.
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.organization_has_module(p_module text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.organization_subscriptions s
        JOIN public.plan_modules pm ON pm.plan_slug = s.plan_slug
        WHERE s.organization_id = public.get_user_organization_id()
          AND pm.module_slug = p_module
          AND (
              (s.status = 'active'
                AND (s.current_period_ends_at IS NULL OR s.current_period_ends_at > now()))
              OR (s.status = 'trialing' AND s.trial_ends_at > now())
          )
    );
$$;

REVOKE ALL ON FUNCTION public.organization_has_module(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.organization_has_module(text) TO authenticated;

-- ------------------------------------------------------------
-- 6. Criar a própria empresa (cadastro sem convite)
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.create_my_organization(
    p_name text,
    p_document text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_user_id uuid := auth.uid();
    v_name text := trim(COALESCE(p_name, ''));
    v_document text := NULLIF(trim(COALESCE(p_document, '')), '');
    v_role_id uuid;
    v_organization_id uuid;
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Usuário não autenticado.';
    END IF;

    IF length(v_name) < 2 THEN
        RAISE EXCEPTION 'Informe o nome da empresa.';
    END IF;

    IF EXISTS (SELECT 1 FROM public.organization_members m WHERE m.user_id = v_user_id) THEN
        RAISE EXCEPTION 'Sua conta já pertence a uma empresa.';
    END IF;

    SELECT r.id INTO v_role_id FROM public.roles r WHERE r.slug = 'owner';

    IF v_role_id IS NULL THEN
        RAISE EXCEPTION 'O papel de proprietário não está cadastrado.';
    END IF;

    INSERT INTO public.organizations (name, document)
    VALUES (v_name, v_document)
    RETURNING id INTO v_organization_id;

    INSERT INTO public.organization_members (organization_id, user_id, role, role_id)
    VALUES (v_organization_id, v_user_id, 'owner', v_role_id);

    -- 14 dias de teste com tudo liberado.
    INSERT INTO public.organization_subscriptions (organization_id, plan_slug, status, trial_ends_at)
    VALUES (v_organization_id, 'completo', 'trialing', now() + interval '14 days');

    RETURN v_organization_id;
END;
$$;

REVOKE ALL ON FUNCTION public.create_my_organization(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_my_organization(text, text) TO authenticated;

COMMIT;
