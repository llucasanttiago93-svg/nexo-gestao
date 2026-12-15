-- ============================================================
-- 053_order_shipping.sql
-- Nexo Gestão
--
-- Envio do pedido e etiqueta.
--
--   1. order_shipments: envio de cada pedido (transportadora,
--      serviço, código de rastreio, frete pago, peso e medidas).
--      Um envio ativo por pedido; cancelado fica no histórico.
--      - source 'manual': rastreio digitado (Jadlog, motoboy...);
--        o app grava.
--      - source 'correios' / 'melhor_envio': etiqueta gerada pela
--        transportadora; só a Edge Function shipping grava.
--   2. shipping_settings: contrato dos Correios (usuário, cartão
--      de postagem), serviços usados (PAC, SEDEX...) e a caixa
--      padrão. O app só muda serviços e caixa padrão.
--   3. shipping_provider_credentials: código de acesso à API dos
--      Correios, cifrado; só a Edge Function lê e grava.
--
-- Rode depois da 052. Pode rodar mais de uma vez.
-- ============================================================

BEGIN;

-- ------------------------------------------------------------
-- 1. Envio do pedido
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.order_shipments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    carrier text NOT NULL
        CHECK (carrier IN ('correios', 'jadlog', 'loggi', 'jt', 'melhor_envio', 'own', 'other')),
    source text NOT NULL DEFAULT 'manual'
        CHECK (source IN ('manual', 'correios', 'melhor_envio')),
    service_code text,
    service_name text CHECK (service_name IS NULL OR length(service_name) <= 80),
    tracking_code text CHECK (tracking_code IS NULL OR length(tracking_code) <= 50),
    -- Id da etiqueta na transportadora (pré-postagem dos Correios).
    provider_ref text,
    -- Quanto a loja pagou de frete (não é o frete cobrado do cliente, que fica no pedido).
    freight_cost numeric(10,2) CHECK (freight_cost IS NULL OR freight_cost >= 0),
    weight_kg numeric(10,3) CHECK (weight_kg IS NULL OR weight_kg >= 0),
    width_cm numeric(8,1) CHECK (width_cm IS NULL OR width_cm >= 0),
    height_cm numeric(8,1) CHECK (height_cm IS NULL OR height_cm >= 0),
    length_cm numeric(8,1) CHECK (length_cm IS NULL OR length_cm >= 0),
    -- Último andamento da entrega (ex.: "Objeto entregue ao destinatário").
    tracking_status text,
    tracking_updated_at timestamptz,
    status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled')),
    cancelled_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS order_shipments_one_active_idx
    ON public.order_shipments (order_id) WHERE status = 'active';
CREATE INDEX IF NOT EXISTS order_shipments_org_idx
    ON public.order_shipments (organization_id, created_at DESC);
CREATE INDEX IF NOT EXISTS order_shipments_tracking_idx
    ON public.order_shipments (organization_id, tracking_code);

ALTER TABLE public.order_shipments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Members can view shipments" ON public.order_shipments;
CREATE POLICY "Members can view shipments"
ON public.order_shipments FOR SELECT TO authenticated
USING (organization_id = public.get_user_organization_id() AND public.has_permission('orders', 'view'));

DROP POLICY IF EXISTS "Editors can add manual shipments" ON public.order_shipments;
CREATE POLICY "Editors can add manual shipments"
ON public.order_shipments FOR INSERT TO authenticated
WITH CHECK (
    organization_id = public.get_user_organization_id()
    AND public.has_permission('orders', 'edit')
    AND source = 'manual'
    AND EXISTS (
        SELECT 1 FROM public.orders o
        WHERE o.id = order_id AND o.organization_id = public.get_user_organization_id()
    )
);

DROP POLICY IF EXISTS "Editors can change manual shipments" ON public.order_shipments;
CREATE POLICY "Editors can change manual shipments"
ON public.order_shipments FOR UPDATE TO authenticated
USING (organization_id = public.get_user_organization_id() AND public.has_permission('orders', 'edit') AND source = 'manual')
WITH CHECK (organization_id = public.get_user_organization_id() AND source = 'manual');

GRANT SELECT, INSERT, UPDATE ON public.order_shipments TO authenticated;

-- ------------------------------------------------------------
-- 2. Configuração de envio da empresa
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.shipping_settings (
    organization_id uuid PRIMARY KEY REFERENCES public.organizations(id) ON DELETE CASCADE,
    provider text NOT NULL DEFAULT 'correios' CHECK (provider IN ('correios', 'melhor_envio')),
    correios_environment text NOT NULL DEFAULT 'production'
        CHECK (correios_environment IN ('homologation', 'production')),
    -- Usuário do Meu Correios (idCorreios), cartão de postagem e o contrato/DR que os Correios devolvem.
    correios_user text,
    correios_card text,
    correios_contract text,
    correios_dr text,
    correios_connected_at timestamptz,
    -- Serviços do contrato que aparecem na hora de gerar a etiqueta: [{ "code": "03298", "name": "PAC" }]
    correios_services jsonb NOT NULL DEFAULT '[{"code":"03298","name":"PAC"},{"code":"03220","name":"SEDEX"}]'::jsonb,
    -- Caixa usada quando os produtos não têm peso e medidas.
    default_weight_kg numeric(10,3) NOT NULL DEFAULT 0.3 CHECK (default_weight_kg > 0),
    default_width_cm numeric(8,1) NOT NULL DEFAULT 15 CHECK (default_width_cm > 0),
    default_height_cm numeric(8,1) NOT NULL DEFAULT 10 CHECK (default_height_cm > 0),
    default_length_cm numeric(8,1) NOT NULL DEFAULT 20 CHECK (default_length_cm > 0),
    updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.shipping_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Members can view shipping settings" ON public.shipping_settings;
CREATE POLICY "Members can view shipping settings"
ON public.shipping_settings FOR SELECT TO authenticated
USING (organization_id = public.get_user_organization_id());

DROP POLICY IF EXISTS "Settings editors can create shipping settings" ON public.shipping_settings;
CREATE POLICY "Settings editors can create shipping settings"
ON public.shipping_settings FOR INSERT TO authenticated
WITH CHECK (organization_id = public.get_user_organization_id() AND public.has_permission('settings', 'edit'));

DROP POLICY IF EXISTS "Settings editors can update shipping settings" ON public.shipping_settings;
CREATE POLICY "Settings editors can update shipping settings"
ON public.shipping_settings FOR UPDATE TO authenticated
USING (organization_id = public.get_user_organization_id() AND public.has_permission('settings', 'edit'))
WITH CHECK (organization_id = public.get_user_organization_id());

-- O app só mexe nos serviços e na caixa padrão; os dados do contrato vêm da Edge Function.
REVOKE ALL ON public.shipping_settings FROM anon, authenticated;
GRANT SELECT ON public.shipping_settings TO authenticated;
GRANT INSERT (organization_id, correios_services, default_weight_kg, default_width_cm, default_height_cm, default_length_cm, updated_at)
    ON public.shipping_settings TO authenticated;
-- organization_id entra no UPDATE porque o "salvar" do app é um upsert (a política mantém a mesma empresa).
GRANT UPDATE (organization_id, correios_services, default_weight_kg, default_width_cm, default_height_cm, default_length_cm, updated_at)
    ON public.shipping_settings TO authenticated;

-- ------------------------------------------------------------
-- 3. Acesso à transportadora (cifrado)
-- ------------------------------------------------------------
-- Sem nenhuma política: só a Edge Function (chave de serviço) lê e grava.
CREATE TABLE IF NOT EXISTS public.shipping_provider_credentials (
    organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    provider text NOT NULL CHECK (provider IN ('correios', 'melhor_envio')),
    secret_encrypted text NOT NULL,
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (organization_id, provider)
);

ALTER TABLE public.shipping_provider_credentials ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.shipping_provider_credentials FROM anon, authenticated;

COMMIT;
