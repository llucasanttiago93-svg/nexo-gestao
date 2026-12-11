-- ============================================================
-- 030_fiscal.sql
-- Nexo Gestão
--
-- Nota fiscal (NF-e modelo 55 e NFC-e modelo 65) para qualquer
-- regime: MEI, Simples Nacional, Simples com excesso de
-- sublimite, Lucro Presumido e Lucro Real.
--
--   * fiscal_settings: dados fiscais da empresa (um por empresa)
--   * fiscal_documents: cada nota (rascunho → autorizada/cancelada)
--   * clientes e empresa ganham inscrição estadual e código IBGE
--     da cidade (a SEFAZ exige)
--   * reserve_fiscal_number: separa o próximo número da nota sem
--     pular nem repetir (contagem separada para o ambiente de teste)
--   * fiscal_provider_credentials: acesso ao provedor de nota fiscal,
--     guardado cifrado e só lido pela Edge Function (nunca pelo app)
--   * fiscal_document_corrections: cartas de correção (CC-e)
--
-- A comunicação com a SEFAZ é feita pela Edge Function
-- fiscal-documents (com o provedor de nota fiscal).
-- Pode rodar mais de uma vez sem problema.
-- ============================================================

BEGIN;

-- ------------------------------------------------------------
-- 1. Cliente e empresa: dados que a nota exige
-- ------------------------------------------------------------
ALTER TABLE public.customers
    ADD COLUMN IF NOT EXISTS state_registration text,
    ADD COLUMN IF NOT EXISTS ie_status text NOT NULL DEFAULT 'non_contributor',
    ADD COLUMN IF NOT EXISTS city_code text;

ALTER TABLE public.customers DROP CONSTRAINT IF EXISTS customers_ie_status_check;
ALTER TABLE public.customers
    ADD CONSTRAINT customers_ie_status_check
    CHECK (ie_status IN ('contributor', 'exempt', 'non_contributor'));

ALTER TABLE public.company_profiles
    ADD COLUMN IF NOT EXISTS city_code text;

-- Produto com substituição tributária: o ICMS já foi pago antes (pelo fornecedor/fabricante).
ALTER TABLE public.products
    ADD COLUMN IF NOT EXISTS icms_st boolean NOT NULL DEFAULT false;

-- ------------------------------------------------------------
-- 2. Configuração fiscal da empresa
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.fiscal_settings (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL UNIQUE REFERENCES public.organizations(id) ON DELETE CASCADE,
    tax_regime text NOT NULL DEFAULT 'simples'
        CHECK (tax_regime IN ('mei', 'simples', 'simples_excess', 'presumido', 'real')),
    legal_name text,
    state_registration text,
    municipal_registration text,
    cnae text,
    environment text NOT NULL DEFAULT 'homologation'
        CHECK (environment IN ('homologation', 'production')),
    provider text NOT NULL DEFAULT 'dotcompany'
        CHECK (provider IN ('dadosjah', 'dotcompany')),
    nfe_series integer NOT NULL DEFAULT 1 CHECK (nfe_series BETWEEN 0 AND 999),
    nfe_next_number integer NOT NULL DEFAULT 1 CHECK (nfe_next_number BETWEEN 1 AND 999999999),
    nfce_series integer NOT NULL DEFAULT 1 CHECK (nfce_series BETWEEN 0 AND 999),
    nfce_next_number integer NOT NULL DEFAULT 1 CHECK (nfce_next_number BETWEEN 1 AND 999999999),
    -- Numeração do ambiente de teste: não gasta os números das notas de verdade.
    test_nfe_next_number integer NOT NULL DEFAULT 1 CHECK (test_nfe_next_number BETWEEN 1 AND 999999999),
    test_nfce_next_number integer NOT NULL DEFAULT 1 CHECK (test_nfce_next_number BETWEEN 1 AND 999999999),
    -- Só o número de identificação do CSC; o código secreto vai direto para o provedor.
    nfce_csc_id text,
    icms_rate numeric(5,2) NOT NULL DEFAULT 0 CHECK (icms_rate BETWEEN 0 AND 100),
    simples_credit_rate numeric(5,2) NOT NULL DEFAULT 0 CHECK (simples_credit_rate BETWEEN 0 AND 100),
    pis_rate numeric(5,2),
    cofins_rate numeric(5,2),
    additional_info text,
    certificate_expires_at timestamptz,
    certificate_holder text,
    provider_account text,
    provider_synced_at timestamptz,
    -- Marketplaces onde a empresa vende: [{ id, name, cnpj, sellerId }] (vão na NF-e como intermediador).
    marketplaces jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(marketplaces) = 'array'),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.fiscal_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Members can view fiscal settings" ON public.fiscal_settings;
CREATE POLICY "Members can view fiscal settings"
ON public.fiscal_settings FOR SELECT TO authenticated
USING (
    organization_id = public.get_user_organization_id()
    AND public.has_permission('invoices', 'view')
);

DROP POLICY IF EXISTS "Managers can create fiscal settings" ON public.fiscal_settings;
CREATE POLICY "Managers can create fiscal settings"
ON public.fiscal_settings FOR INSERT TO authenticated
WITH CHECK (
    organization_id = public.get_user_organization_id()
    AND public.has_permission('invoices', 'edit')
);

DROP POLICY IF EXISTS "Managers can update fiscal settings" ON public.fiscal_settings;
CREATE POLICY "Managers can update fiscal settings"
ON public.fiscal_settings FOR UPDATE TO authenticated
USING (
    organization_id = public.get_user_organization_id()
    AND public.has_permission('invoices', 'edit')
)
WITH CHECK (organization_id = public.get_user_organization_id());

GRANT SELECT, INSERT, UPDATE ON public.fiscal_settings TO authenticated;

-- ------------------------------------------------------------
-- 3. Notas fiscais
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.fiscal_documents (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
    model text NOT NULL CHECK (model IN ('nfe', 'nfce')),
    environment text NOT NULL CHECK (environment IN ('homologation', 'production')),
    series integer NOT NULL,
    number integer,
    status text NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'processing', 'authorized', 'rejected', 'denied', 'cancelled', 'error')),
    recipient_name text,
    recipient_document text,
    total numeric(12,2) NOT NULL DEFAULT 0,
    payload jsonb NOT NULL,
    access_key text,
    protocol text,
    provider text,
    provider_id text,
    status_code text,
    status_reason text,
    pdf_url text,
    xml_url text,
    issued_at timestamptz,
    cancelled_at timestamptz,
    cancel_reason text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS fiscal_documents_number_unique
    ON public.fiscal_documents (organization_id, model, environment, series, number)
    WHERE number IS NOT NULL;

CREATE INDEX IF NOT EXISTS fiscal_documents_org_created_idx
    ON public.fiscal_documents (organization_id, created_at DESC);

CREATE INDEX IF NOT EXISTS fiscal_documents_order_idx
    ON public.fiscal_documents (order_id);

ALTER TABLE public.fiscal_documents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Members can view fiscal documents" ON public.fiscal_documents;
CREATE POLICY "Members can view fiscal documents"
ON public.fiscal_documents FOR SELECT TO authenticated
USING (
    organization_id = public.get_user_organization_id()
    AND public.has_permission('invoices', 'view')
);

-- Pelo app só se cria e mexe em rascunho; o resto é feito pela Edge Function.
DROP POLICY IF EXISTS "Issuers can create draft documents" ON public.fiscal_documents;
CREATE POLICY "Issuers can create draft documents"
ON public.fiscal_documents FOR INSERT TO authenticated
WITH CHECK (
    organization_id = public.get_user_organization_id()
    AND public.has_permission('invoices', 'create')
    AND status = 'draft'
    AND number IS NULL
);

DROP POLICY IF EXISTS "Issuers can update unsent documents" ON public.fiscal_documents;
CREATE POLICY "Issuers can update unsent documents"
ON public.fiscal_documents FOR UPDATE TO authenticated
USING (
    organization_id = public.get_user_organization_id()
    AND public.has_permission('invoices', 'create')
    AND status IN ('draft', 'rejected', 'error')
)
WITH CHECK (
    organization_id = public.get_user_organization_id()
    AND status IN ('draft', 'rejected', 'error')
);

DROP POLICY IF EXISTS "Issuers can delete drafts" ON public.fiscal_documents;
CREATE POLICY "Issuers can delete drafts"
ON public.fiscal_documents FOR DELETE TO authenticated
USING (
    organization_id = public.get_user_organization_id()
    AND public.has_permission('invoices', 'create')
    AND status = 'draft'
    AND number IS NULL
);

-- Pelo app só dá para gravar o conteúdo do rascunho. Chave, protocolo, situação final e links
-- dos arquivos só são gravados pela Edge Function (que usa a chave de serviço).
REVOKE INSERT, UPDATE ON public.fiscal_documents FROM authenticated;
GRANT SELECT, DELETE ON public.fiscal_documents TO authenticated;
GRANT INSERT (organization_id, user_id, order_id, model, environment, series, status,
              payload, total, recipient_name, recipient_document)
    ON public.fiscal_documents TO authenticated;
GRANT UPDATE (payload, total, recipient_name, recipient_document, updated_at)
    ON public.fiscal_documents TO authenticated;

-- ------------------------------------------------------------
-- 4. Próximo número da nota (sem pular nem repetir)
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.reserve_fiscal_number(p_document_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_org uuid := public.get_user_organization_id();
    v_doc public.fiscal_documents%ROWTYPE;
    v_number integer;
BEGIN
    IF NOT public.has_permission('invoices', 'create') THEN
        RAISE EXCEPTION 'Você não tem permissão para emitir notas fiscais.';
    END IF;

    SELECT * INTO v_doc FROM public.fiscal_documents
    WHERE id = p_document_id AND organization_id = v_org
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Nota fiscal não encontrada.';
    END IF;

    IF v_doc.status NOT IN ('draft', 'rejected', 'error') THEN
        RAISE EXCEPTION 'Esta nota já foi enviada.';
    END IF;

    -- Nota rejeitada pode ser corrigida e reenviada com o mesmo número.
    IF v_doc.number IS NOT NULL THEN
        UPDATE public.fiscal_documents SET status = 'processing', updated_at = now() WHERE id = v_doc.id;
        RETURN v_doc.number;
    END IF;

    IF v_doc.environment = 'production' AND v_doc.model = 'nfe' THEN
        UPDATE public.fiscal_settings
        SET nfe_next_number = nfe_next_number + 1, updated_at = now()
        WHERE organization_id = v_org
        RETURNING nfe_next_number - 1 INTO v_number;
    ELSIF v_doc.environment = 'production' THEN
        UPDATE public.fiscal_settings
        SET nfce_next_number = nfce_next_number + 1, updated_at = now()
        WHERE organization_id = v_org
        RETURNING nfce_next_number - 1 INTO v_number;
    ELSIF v_doc.model = 'nfe' THEN
        UPDATE public.fiscal_settings
        SET test_nfe_next_number = test_nfe_next_number + 1, updated_at = now()
        WHERE organization_id = v_org
        RETURNING test_nfe_next_number - 1 INTO v_number;
    ELSE
        UPDATE public.fiscal_settings
        SET test_nfce_next_number = test_nfce_next_number + 1, updated_at = now()
        WHERE organization_id = v_org
        RETURNING test_nfce_next_number - 1 INTO v_number;
    END IF;

    IF v_number IS NULL THEN
        RAISE EXCEPTION 'Preencha os dados fiscais da empresa antes de emitir notas.';
    END IF;

    UPDATE public.fiscal_documents
    SET number = v_number, status = 'processing', updated_at = now()
    WHERE id = v_doc.id;

    RETURN v_number;
END;
$$;

REVOKE ALL ON FUNCTION public.reserve_fiscal_number(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.reserve_fiscal_number(uuid) TO authenticated;

-- ------------------------------------------------------------
-- 4b. Acesso ao provedor de nota fiscal (cifrado)
-- ------------------------------------------------------------
-- Sem nenhuma política: só a Edge Function (chave de serviço) lê e grava.
CREATE TABLE IF NOT EXISTS public.fiscal_provider_credentials (
    organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    provider text NOT NULL CHECK (provider IN ('dadosjah', 'dotcompany')),
    -- Login/chave do provedor, cifrado com a chave FISCAL_SECRET_KEY da Edge Function.
    secret_encrypted text NOT NULL,
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (organization_id, provider)
);

ALTER TABLE public.fiscal_provider_credentials ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.fiscal_provider_credentials FROM anon, authenticated;

-- ------------------------------------------------------------
-- 4c. Cartas de correção (CC-e) das notas
-- ------------------------------------------------------------
-- Cada carta substitui a anterior (a SEFAZ aceita até 20 por nota).
-- Só a Edge Function grava; o app só lê.
CREATE TABLE IF NOT EXISTS public.fiscal_document_corrections (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    document_id uuid NOT NULL REFERENCES public.fiscal_documents(id) ON DELETE CASCADE,
    user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    sequence integer NOT NULL CHECK (sequence BETWEEN 1 AND 20),
    correction text NOT NULL,
    protocol text,
    status_code text,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (document_id, sequence)
);

CREATE INDEX IF NOT EXISTS fiscal_document_corrections_document_idx
    ON public.fiscal_document_corrections (document_id, sequence DESC);

ALTER TABLE public.fiscal_document_corrections ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Members can view corrections" ON public.fiscal_document_corrections;
CREATE POLICY "Members can view corrections"
ON public.fiscal_document_corrections FOR SELECT TO authenticated
USING (
    organization_id = public.get_user_organization_id()
    AND public.has_permission('invoices', 'view')
);

REVOKE ALL ON public.fiscal_document_corrections FROM anon;
GRANT SELECT ON public.fiscal_document_corrections TO authenticated;

-- ------------------------------------------------------------
-- 5. Permissões
-- ------------------------------------------------------------
INSERT INTO public.permissions (module, action, name, description)
SELECT v.module, v.action, v.name, v.description
FROM (VALUES
    ('invoices', 'view', 'Ver notas fiscais', 'Ver as notas fiscais emitidas.'),
    ('invoices', 'create', 'Emitir notas fiscais', 'Criar e enviar notas fiscais.'),
    ('invoices', 'cancel', 'Cancelar notas fiscais', 'Cancelar notas fiscais autorizadas.'),
    ('invoices', 'edit', 'Configurar nota fiscal', 'Alterar os dados fiscais da empresa e o certificado.')
) AS v(module, action, name, description)
WHERE NOT EXISTS (
    SELECT 1 FROM public.permissions p WHERE p.module = v.module AND p.action = v.action
);

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
CROSS JOIN public.permissions p
WHERE p.module = 'invoices'
  AND (
      r.slug IN ('owner', 'admin')
      OR (r.slug IN ('sales', 'finance') AND p.action IN ('view', 'create'))
  )
ON CONFLICT DO NOTHING;

-- ------------------------------------------------------------
-- 6. Módulo nos planos (nota fiscal é essencial: Profissional e Completo)
-- ------------------------------------------------------------
INSERT INTO public.plan_modules (plan_slug, module_slug)
VALUES ('profissional', 'invoices'), ('completo', 'invoices')
ON CONFLICT DO NOTHING;

-- ------------------------------------------------------------
-- 7. Histórico de alterações
-- ------------------------------------------------------------
-- (fiscal_settings fica fora: guarda o código secreto da NFC-e.)
DROP TRIGGER IF EXISTS audit_log ON public.fiscal_documents;
CREATE TRIGGER audit_log
AFTER INSERT OR UPDATE OR DELETE ON public.fiscal_documents
FOR EACH ROW EXECUTE FUNCTION public.write_audit_log();

COMMIT;
