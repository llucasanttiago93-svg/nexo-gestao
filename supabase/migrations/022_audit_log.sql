-- ============================================================
-- 022_audit_log.sql
-- Nexo Gestão
--
-- Histórico de alterações: quem criou, alterou ou excluiu cada
-- registro importante da empresa, e quando.
--
-- * Gravado por gatilhos no próprio banco (vale para o app, para
--   funções do banco e para qualquer outra integração).
-- * Cada empresa só vê o próprio histórico, e só quem tem a
--   permissão settings.view (proprietário e administrador).
-- * Ninguém edita nem apaga o histórico pelo app.
-- ============================================================

BEGIN;

-- ------------------------------------------------------------
-- 1. Tabela
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    table_name text NOT NULL,
    record_id text,
    record_label text,
    action text NOT NULL CHECK (action IN ('insert', 'update', 'delete')),
    changed_fields jsonb,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_org_created
    ON public.audit_logs (organization_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_audit_logs_org_table
    ON public.audit_logs (organization_id, table_name, created_at DESC);

-- ------------------------------------------------------------
-- 2. Acesso: só leitura, só da própria empresa, só com permissão
-- ------------------------------------------------------------
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Members with permission can view audit logs" ON public.audit_logs;
CREATE POLICY "Members with permission can view audit logs"
ON public.audit_logs
FOR SELECT
TO authenticated
USING (
    organization_id = public.get_user_organization_id()
    AND public.has_permission('settings', 'view')
);

REVOKE INSERT, UPDATE, DELETE ON public.audit_logs FROM authenticated, anon;
GRANT SELECT ON public.audit_logs TO authenticated;

-- ------------------------------------------------------------
-- 3. Função do gatilho
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.write_audit_log()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_new jsonb := CASE WHEN TG_OP <> 'DELETE' THEN to_jsonb(NEW) END;
    v_old jsonb := CASE WHEN TG_OP <> 'INSERT' THEN to_jsonb(OLD) END;
    v_row jsonb := coalesce(v_new, v_old);
    v_changed jsonb;
BEGIN
    IF v_row ->> 'organization_id' IS NULL THEN
        RETURN coalesce(NEW, OLD);
    END IF;

    -- Empresa sendo excluída (exclusão em cascata): não há onde registrar.
    IF TG_OP = 'DELETE' AND NOT EXISTS (
        SELECT 1 FROM public.organizations WHERE id = (v_row ->> 'organization_id')::uuid
    ) THEN
        RETURN OLD;
    END IF;

    IF TG_OP = 'UPDATE' THEN
        SELECT jsonb_object_agg(n.key, jsonb_build_object('from', v_old -> n.key, 'to', n.value))
        INTO v_changed
        FROM jsonb_each(v_new) AS n
        WHERE n.key NOT IN ('updated_at', 'created_at')
          AND n.value IS DISTINCT FROM v_old -> n.key;

        -- Só o updated_at mudou: nada a registrar.
        IF v_changed IS NULL THEN
            RETURN NEW;
        END IF;
    END IF;

    INSERT INTO public.audit_logs (
        organization_id, user_id, table_name, record_id, record_label, action, changed_fields
    )
    VALUES (
        (v_row ->> 'organization_id')::uuid,
        auth.uid(),
        TG_TABLE_NAME,
        coalesce(v_row ->> 'id', v_row ->> 'user_id'),
        coalesce(
            v_row ->> 'name',
            v_row ->> 'description',
            v_row ->> 'company_name',
            '#' || (v_row ->> 'order_number'),
            'Parcela ' || (v_row ->> 'installment_number')
        ),
        lower(TG_OP),
        v_changed
    );

    RETURN coalesce(NEW, OLD);
END;
$$;

-- ------------------------------------------------------------
-- 4. Gatilhos nas tabelas importantes
-- ------------------------------------------------------------
DO $$
DECLARE
    v_table text;
BEGIN
    FOREACH v_table IN ARRAY ARRAY[
        'customers',
        'products',
        'categories',
        'orders',
        'accounts_receivable',
        'accounts_receivable_installments',
        'accounts_payable',
        'accounts_payable_installments',
        'finance_accounts',
        'organization_members',
        'company_profiles',
        'company_preferences'
    ]
    LOOP
        IF to_regclass('public.' || v_table) IS NOT NULL THEN
            EXECUTE format('DROP TRIGGER IF EXISTS audit_log ON public.%I', v_table);
            EXECUTE format(
                'CREATE TRIGGER audit_log AFTER INSERT OR UPDATE OR DELETE ON public.%I
                 FOR EACH ROW EXECUTE FUNCTION public.write_audit_log()',
                v_table
            );
        END IF;
    END LOOP;
END
$$;

COMMIT;

-- ------------------------------------------------------------
-- Conferência (só leitura): últimas 20 alterações
-- ------------------------------------------------------------
-- SELECT created_at, table_name, action, record_label, changed_fields
-- FROM public.audit_logs
-- ORDER BY created_at DESC
-- LIMIT 20;
