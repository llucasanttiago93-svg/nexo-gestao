-- ============================================================
-- 048_product_kits.sql
-- Nexo Gestão
--
-- Kit (composição): um produto feito de outros (ex.: "Kit Shampoo +
-- Condicionador" = 1 shampoo + 1 condicionador).
--
--   * O estoque do kit é calculado: quantos kits dá para montar com
--     o estoque dos itens. Muda sozinho quando um item muda.
--   * Vender um kit baixa os itens; cancelar ou devolver o kit devolve
--     os itens (o banco faz isso para PDV, pedido, cancelamento e
--     devolução, porque todos mudam o estoque do produto).
--   * Kit não pode ter variações nem conter outro kit.
--
-- Rode depois da 047.
-- ============================================================

BEGIN;

ALTER TABLE public.products ADD COLUMN IF NOT EXISTS is_kit boolean NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS public.product_kit_items (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    kit_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    component_id uuid NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
    quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 1000),
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (kit_id, component_id),
    CHECK (kit_id <> component_id)
);

CREATE INDEX IF NOT EXISTS product_kit_items_component_idx ON public.product_kit_items (component_id);

ALTER TABLE public.product_kit_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Members can view kit items" ON public.product_kit_items;
CREATE POLICY "Members can view kit items"
ON public.product_kit_items FOR SELECT TO authenticated
USING (organization_id = public.get_user_organization_id());

GRANT SELECT ON public.product_kit_items TO authenticated;

ALTER TABLE public.stock_movements DROP CONSTRAINT IF EXISTS stock_movements_type_check;
ALTER TABLE public.stock_movements ADD CONSTRAINT stock_movements_type_check
    CHECK (type IN (
        'initial', 'sale', 'sale_cancel', 'purchase', 'adjustment', 'return',
        'manual_in', 'loss', 'internal_use', 'kit'
    ));

-- ------------------------------------------------------------
-- Estoque do kit = menor (estoque do item / quantidade no kit)
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.recompute_kit_stock(p_kit_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_stock integer;
BEGIN
    SELECT coalesce(min(floor(c.stock::numeric / i.quantity)), 0)::integer INTO v_stock
    FROM public.product_kit_items i
    JOIN public.products c ON c.id = i.component_id
    WHERE i.kit_id = p_kit_id;

    PERFORM set_config('nexo.kit_sync', 'on', true);
    UPDATE public.products SET stock = greatest(v_stock, 0), updated_at = now()
    WHERE id = p_kit_id AND is_kit AND stock IS DISTINCT FROM greatest(v_stock, 0);
    PERFORM set_config('nexo.kit_sync', 'off', true);
END;
$$;

REVOKE ALL ON FUNCTION public.recompute_kit_stock(uuid) FROM PUBLIC;

-- ------------------------------------------------------------
-- Gatilho: kit mudou de estoque → itens acompanham;
--          item mudou → recalcula os kits que usam ele.
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.products_kit_stock_sync()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_delta integer := NEW.stock - OLD.stock;
    v_item record;
    v_kit uuid;
BEGIN
    IF coalesce(current_setting('nexo.kit_sync', true), '') = 'on' THEN
        RETURN NULL;
    END IF;

    IF NEW.is_kit THEN
        FOR v_item IN
            SELECT i.component_id, i.quantity, c.name, c.stock
            FROM public.product_kit_items i
            JOIN public.products c ON c.id = i.component_id
            WHERE i.kit_id = NEW.id
        LOOP
            IF v_item.stock + v_delta * v_item.quantity < 0 THEN
                RAISE EXCEPTION 'Não há % suficiente para montar o kit %.', v_item.name, NEW.name;
            END IF;
            UPDATE public.products SET stock = stock + v_delta * v_item.quantity, updated_at = now()
            WHERE id = v_item.component_id;
            PERFORM public.record_stock_movement(
                v_item.component_id, 'kit', v_delta * v_item.quantity, NULL, 'Kit: ' || NEW.name
            );
        END LOOP;
        RETURN NULL;
    END IF;

    FOR v_kit IN SELECT kit_id FROM public.product_kit_items WHERE component_id = NEW.id LOOP
        PERFORM public.recompute_kit_stock(v_kit);
    END LOOP;
    RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS products_kit_stock_sync ON public.products;
CREATE TRIGGER products_kit_stock_sync
    AFTER UPDATE OF stock ON public.products
    FOR EACH ROW
    WHEN (OLD.stock IS DISTINCT FROM NEW.stock AND NOT public.is_importing())
    EXECUTE FUNCTION public.products_kit_stock_sync();

-- ------------------------------------------------------------
-- Salvar a composição do kit. p_items: [{ component_id, quantity }]
-- Lista vazia = deixa de ser kit.
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.save_product_kit(p_kit_id uuid, p_items jsonb)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_org uuid := public.get_user_organization_id();
    v_kit record;
    v_count integer;
BEGIN
    IF NOT public.has_permission('products', 'edit') THEN
        RAISE EXCEPTION 'Você não tem permissão para editar produtos.';
    END IF;

    SELECT id, parent_id, has_variations INTO v_kit
    FROM public.products WHERE id = p_kit_id AND organization_id = v_org
    FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Produto não encontrado.'; END IF;
    IF v_kit.parent_id IS NOT NULL OR v_kit.has_variations THEN
        RAISE EXCEPTION 'Produto com variações não pode ser kit.';
    END IF;

    IF EXISTS (SELECT 1 FROM public.product_kit_items WHERE component_id = p_kit_id) THEN
        RAISE EXCEPTION 'Este produto faz parte de outro kit e não pode virar kit.';
    END IF;

    IF EXISTS (
        SELECT 1 FROM jsonb_array_elements(p_items) i
        LEFT JOIN public.products c ON c.id = (i ->> 'component_id')::uuid AND c.organization_id = v_org
        WHERE c.id IS NULL OR c.is_kit OR c.has_variations OR c.id = p_kit_id
           OR coalesce((i ->> 'quantity')::integer, 0) NOT BETWEEN 1 AND 1000
    ) THEN
        RAISE EXCEPTION 'Confira os itens do kit: use produtos simples (sem variações e que não sejam kit), com quantidade de 1 a 1000.';
    END IF;

    DELETE FROM public.product_kit_items WHERE kit_id = p_kit_id;

    INSERT INTO public.product_kit_items (organization_id, kit_id, component_id, quantity)
    SELECT v_org, p_kit_id, (i ->> 'component_id')::uuid, sum((i ->> 'quantity')::integer)
    FROM jsonb_array_elements(p_items) i
    GROUP BY (i ->> 'component_id')::uuid;
    GET DIAGNOSTICS v_count = ROW_COUNT;

    UPDATE public.products SET is_kit = v_count > 0, updated_at = now() WHERE id = p_kit_id;
    IF v_count > 0 THEN
        PERFORM public.recompute_kit_stock(p_kit_id);
    END IF;
    RETURN v_count;
END;
$$;

REVOKE ALL ON FUNCTION public.save_product_kit(uuid, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.save_product_kit(uuid, jsonb) TO authenticated;

COMMIT;
