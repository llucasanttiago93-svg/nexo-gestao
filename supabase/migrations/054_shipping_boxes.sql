-- ============================================================
-- 054_shipping_boxes.sql
-- Nexo Gestão
--
-- Caixas de envio da empresa (pequena, média, grande...): medidas
-- e peso da caixa vazia. Na hora de gerar a etiqueta, o Nexo
-- sugere a menor caixa onde os produtos cabem e soma o peso.
--
-- Rode depois da 053. Pode rodar mais de uma vez.
-- ============================================================

BEGIN;

CREATE TABLE IF NOT EXISTS public.shipping_boxes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    name text NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 60),
    length_cm numeric(8,1) NOT NULL CHECK (length_cm > 0 AND length_cm <= 100),
    width_cm numeric(8,1) NOT NULL CHECK (width_cm > 0 AND width_cm <= 100),
    height_cm numeric(8,1) NOT NULL CHECK (height_cm > 0 AND height_cm <= 100),
    -- Peso da caixa vazia (somado ao peso dos produtos).
    weight_kg numeric(10,3) NOT NULL DEFAULT 0 CHECK (weight_kg >= 0 AND weight_kg <= 30),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS shipping_boxes_org_idx ON public.shipping_boxes (organization_id);

ALTER TABLE public.shipping_boxes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Members can view shipping boxes" ON public.shipping_boxes;
CREATE POLICY "Members can view shipping boxes"
ON public.shipping_boxes FOR SELECT TO authenticated
USING (organization_id = public.get_user_organization_id());

DROP POLICY IF EXISTS "Settings editors can create shipping boxes" ON public.shipping_boxes;
CREATE POLICY "Settings editors can create shipping boxes"
ON public.shipping_boxes FOR INSERT TO authenticated
WITH CHECK (organization_id = public.get_user_organization_id() AND public.has_permission('settings', 'edit'));

DROP POLICY IF EXISTS "Settings editors can update shipping boxes" ON public.shipping_boxes;
CREATE POLICY "Settings editors can update shipping boxes"
ON public.shipping_boxes FOR UPDATE TO authenticated
USING (organization_id = public.get_user_organization_id() AND public.has_permission('settings', 'edit'))
WITH CHECK (organization_id = public.get_user_organization_id());

DROP POLICY IF EXISTS "Settings editors can delete shipping boxes" ON public.shipping_boxes;
CREATE POLICY "Settings editors can delete shipping boxes"
ON public.shipping_boxes FOR DELETE TO authenticated
USING (organization_id = public.get_user_organization_id() AND public.has_permission('settings', 'edit'));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.shipping_boxes TO authenticated;

COMMIT;
