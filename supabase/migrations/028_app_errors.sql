-- ============================================================
-- 028_app_errors.sql
-- Nexo Gestão
--
-- Registro de erros do sistema: quando algo falha, a pessoa vê
-- uma mensagem simples e o detalhe técnico fica guardado aqui
-- para o responsável pelo sistema.
--
-- * O app grava pela função log_app_error (ninguém insere direto).
-- * Cada empresa só vê os próprios erros, e só quem tem a
--   permissão settings.view (proprietário e administrador).
-- * No painel do Supabase (Table Editor > app_errors) o dono do
--   sistema vê os erros de todas as empresas.
-- ============================================================

BEGIN;

-- ------------------------------------------------------------
-- 1. Tabela
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.app_errors (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    organization_id uuid REFERENCES public.organizations(id) ON DELETE CASCADE,
    user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    screen text,
    action text,
    message text NOT NULL,
    technical_detail text,
    user_agent text,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_app_errors_org_created
    ON public.app_errors (organization_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_app_errors_user_created
    ON public.app_errors (user_id, created_at DESC);

-- ------------------------------------------------------------
-- 2. Acesso: só leitura, só da própria empresa, só com permissão
-- ------------------------------------------------------------
ALTER TABLE public.app_errors ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Members with permission can view app errors" ON public.app_errors;
CREATE POLICY "Members with permission can view app errors"
ON public.app_errors
FOR SELECT
TO authenticated
USING (
    organization_id = public.get_user_organization_id()
    AND public.has_permission('settings', 'view')
);

REVOKE INSERT, UPDATE, DELETE ON public.app_errors FROM authenticated, anon;
GRANT SELECT ON public.app_errors TO authenticated;

-- ------------------------------------------------------------
-- 3. Função que o app chama para registrar um erro
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.log_app_error(
    p_screen text,
    p_action text,
    p_message text,
    p_technical_detail text,
    p_user_agent text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_user_id uuid := auth.uid();
BEGIN
    IF v_user_id IS NULL OR coalesce(trim(p_message), '') = '' THEN
        RETURN;
    END IF;

    -- Proteção contra excesso: no máximo 100 registros por pessoa por hora.
    IF (
        SELECT count(*) FROM public.app_errors
        WHERE user_id = v_user_id AND created_at > now() - interval '1 hour'
    ) >= 100 THEN
        RETURN;
    END IF;

    INSERT INTO public.app_errors (
        organization_id, user_id, screen, action, message, technical_detail, user_agent
    ) VALUES (
        public.get_user_organization_id(),
        v_user_id,
        left(p_screen, 200),
        left(p_action, 200),
        left(p_message, 500),
        left(p_technical_detail, 4000),
        left(p_user_agent, 300)
    );

    -- Limpeza: erros com mais de 90 dias saem do registro.
    DELETE FROM public.app_errors WHERE created_at < now() - interval '90 days';
END;
$$;

REVOKE ALL ON FUNCTION public.log_app_error(text, text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.log_app_error(text, text, text, text, text) TO authenticated;

COMMIT;
