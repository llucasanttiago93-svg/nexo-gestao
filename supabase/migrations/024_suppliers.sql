-- ============================================================
-- 024_suppliers.sql
-- Nexo Gestão
--
-- Cadastro de fornecedores (primeira parte de Compras):
--   1. tabela suppliers, separada por empresa;
--   2. ver: qualquer membro da empresa;
--      criar, editar e excluir: quem tem a permissão de compras;
--   3. nova permissão "Excluir compras" para proprietário,
--      administrador e estoquista;
--   4. módulo "Compras e fornecedores" nos planos Profissional e Completo;
--   5. fornecedores entram no histórico de alterações.
--
-- Rode depois da 022 (histórico de alterações).
-- ============================================================

BEGIN;

-- ------------------------------------------------------------
-- 1. Tabela
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.suppliers (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,

    name text NOT NULL,
    email text,
    phone text,
    document text,

    address text,
    number text,
    complement text,
    neighborhood text,
    city text,
    state text,
    zip_code text,

    notes text,

    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS suppliers_organization_id_idx
    ON public.suppliers(organization_id);

CREATE INDEX IF NOT EXISTS suppliers_name_idx
    ON public.suppliers(organization_id, name);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.suppliers TO authenticated;

-- ------------------------------------------------------------
-- 2. Proteção entre empresas (RLS)
-- ------------------------------------------------------------
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Members can view organization suppliers" ON public.suppliers;
CREATE POLICY "Members can view organization suppliers"
ON public.suppliers
FOR SELECT
TO authenticated
USING (organization_id = public.get_user_organization_id());

DROP POLICY IF EXISTS "Purchasers can create suppliers" ON public.suppliers;
CREATE POLICY "Purchasers can create suppliers"
ON public.suppliers
FOR INSERT
TO authenticated
WITH CHECK (
    organization_id = public.get_user_organization_id()
    AND public.has_permission('purchases', 'create')
);

DROP POLICY IF EXISTS "Purchasers can update suppliers" ON public.suppliers;
CREATE POLICY "Purchasers can update suppliers"
ON public.suppliers
FOR UPDATE
TO authenticated
USING (
    organization_id = public.get_user_organization_id()
    AND public.has_permission('purchases', 'edit')
)
WITH CHECK (organization_id = public.get_user_organization_id());

DROP POLICY IF EXISTS "Purchasers can delete suppliers" ON public.suppliers;
CREATE POLICY "Purchasers can delete suppliers"
ON public.suppliers
FOR DELETE
TO authenticated
USING (
    organization_id = public.get_user_organization_id()
    AND public.has_permission('purchases', 'delete')
);

-- ------------------------------------------------------------
-- 3. Permissão de excluir em Compras
-- ------------------------------------------------------------
INSERT INTO public.permissions (module, action, name, description)
SELECT 'purchases', 'delete', 'Excluir compras', 'Excluir fornecedores e compras.'
WHERE NOT EXISTS (
    SELECT 1 FROM public.permissions
    WHERE module = 'purchases' AND action = 'delete'
);

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
CROSS JOIN public.permissions p
WHERE r.slug IN ('owner', 'admin', 'inventory')
  AND p.module = 'purchases'
ON CONFLICT DO NOTHING;

-- ------------------------------------------------------------
-- 4. Módulo nos planos
-- ------------------------------------------------------------
INSERT INTO public.modules (slug, name, description, sort_order)
VALUES ('purchases', 'Compras e fornecedores', 'Fornecedores e entrada de mercadorias', 45)
ON CONFLICT (slug) DO UPDATE
SET name = EXCLUDED.name,
    description = EXCLUDED.description,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.plan_modules (plan_slug, module_slug)
VALUES ('profissional', 'purchases'), ('completo', 'purchases')
ON CONFLICT DO NOTHING;

-- ------------------------------------------------------------
-- 5. Histórico de alterações
-- ------------------------------------------------------------
DROP TRIGGER IF EXISTS audit_log ON public.suppliers;
CREATE TRIGGER audit_log
AFTER INSERT OR UPDATE OR DELETE ON public.suppliers
FOR EACH ROW EXECUTE FUNCTION public.write_audit_log();

COMMIT;
