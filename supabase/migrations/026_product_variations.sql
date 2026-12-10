-- ============================================================
-- 026_product_variations.sql
-- Nexo Gestão
--
-- Variações de produto (tamanho, cor...), como no Bling:
--   1. cada variação é um produto "filho" (parent_id), com SKU,
--      preço, custo e estoque próprios. Por isso pedidos, PDV e
--      compras funcionam com variações sem mudar nada;
--   2. o produto "pai" agrupa as variações: o estoque dele é sempre
--      a soma do estoque das variações (calculado pelo banco);
--   3. variação não tem variação (só um nível);
--   4. variações não contam no limite de produtos do plano.
--
-- Pode rodar a qualquer momento depois da 021 (limites do plano).
-- ============================================================

BEGIN;

-- ------------------------------------------------------------
-- 1. Colunas
-- ------------------------------------------------------------
ALTER TABLE public.products
    ADD COLUMN IF NOT EXISTS parent_id uuid REFERENCES public.products(id) ON DELETE CASCADE,
    ADD COLUMN IF NOT EXISTS variation_attributes jsonb,
    ADD COLUMN IF NOT EXISTS has_variations boolean NOT NULL DEFAULT false;

ALTER TABLE public.products
    DROP CONSTRAINT IF EXISTS products_parent_not_self;

ALTER TABLE public.products
    ADD CONSTRAINT products_parent_not_self CHECK (parent_id IS NULL OR parent_id <> id);

CREATE INDEX IF NOT EXISTS products_parent_id_idx
    ON public.products(parent_id)
    WHERE parent_id IS NOT NULL;

-- ------------------------------------------------------------
-- 2. Antes de gravar: valida o pai e mantém o estoque do pai
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.validate_product_variation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_parent record;
BEGIN
    IF NEW.parent_id IS NOT NULL THEN
        SELECT organization_id, parent_id INTO v_parent
        FROM public.products
        WHERE id = NEW.parent_id;

        IF NOT FOUND OR v_parent.organization_id <> NEW.organization_id THEN
            RAISE EXCEPTION 'Produto principal não encontrado.';
        END IF;

        IF v_parent.parent_id IS NOT NULL THEN
            RAISE EXCEPTION 'Uma variação não pode ter variações.';
        END IF;

        IF NEW.has_variations THEN
            RAISE EXCEPTION 'Um produto com variações não pode virar variação de outro.';
        END IF;
    END IF;

    -- Produto com variações: o estoque é sempre a soma das variações.
    IF TG_OP = 'UPDATE' AND NEW.has_variations THEN
        NEW.stock := COALESCE(
            (SELECT sum(c.stock) FROM public.products c WHERE c.parent_id = NEW.id),
            0
        );
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS validate_product_variation ON public.products;
CREATE TRIGGER validate_product_variation
    BEFORE INSERT OR UPDATE ON public.products
    FOR EACH ROW EXECUTE FUNCTION public.validate_product_variation();

-- ------------------------------------------------------------
-- 3. Depois de gravar uma variação: atualiza o pai
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.sync_variation_parent(p_parent_id uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
    UPDATE public.products p
    SET has_variations = EXISTS (
            SELECT 1 FROM public.products c WHERE c.parent_id = p_parent_id
        ),
        stock = COALESCE(
            (SELECT sum(c.stock) FROM public.products c WHERE c.parent_id = p_parent_id),
            0
        ),
        updated_at = now()
    WHERE p.id = p_parent_id;
$$;

REVOKE ALL ON FUNCTION public.sync_variation_parent(uuid) FROM PUBLIC;

CREATE OR REPLACE FUNCTION public.after_product_variation_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF TG_OP IN ('UPDATE', 'DELETE') AND OLD.parent_id IS NOT NULL THEN
        PERFORM public.sync_variation_parent(OLD.parent_id);
    END IF;

    IF TG_OP IN ('INSERT', 'UPDATE') AND NEW.parent_id IS NOT NULL THEN
        IF TG_OP = 'INSERT' OR NEW.parent_id IS DISTINCT FROM OLD.parent_id OR NEW.stock <> OLD.stock THEN
            PERFORM public.sync_variation_parent(NEW.parent_id);
        END IF;
    END IF;

    RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS after_product_variation_change ON public.products;
CREATE TRIGGER after_product_variation_change
    AFTER INSERT OR UPDATE OF stock, parent_id OR DELETE ON public.products
    FOR EACH ROW EXECUTE FUNCTION public.after_product_variation_change();

-- ------------------------------------------------------------
-- 4. Limite do plano: só produtos principais contam
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.organization_resource_usage(
    p_organization_id uuid,
    p_resource text,
    p_include_pending_invites boolean DEFAULT true
)
RETURNS integer
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_count integer := 0;
BEGIN
    IF p_resource = 'products' THEN
        SELECT count(*) INTO v_count
        FROM public.products
        WHERE organization_id = p_organization_id
          AND parent_id IS NULL;

    ELSIF p_resource = 'orders' THEN
        SELECT count(*) INTO v_count
        FROM public.orders
        WHERE organization_id = p_organization_id
          AND created_at >= date_trunc('month', now());

    ELSIF p_resource = 'users' THEN
        SELECT count(*) INTO v_count
        FROM public.organization_members
        WHERE organization_id = p_organization_id;

        IF p_include_pending_invites THEN
            v_count := v_count + (
                SELECT count(*)
                FROM public.organization_invitations
                WHERE organization_id = p_organization_id
                  AND status = 'pending'
                  AND expires_at > now()
            );
        END IF;
    END IF;

    RETURN v_count;
END;
$$;

DROP TRIGGER IF EXISTS enforce_products_plan_limit ON public.products;
CREATE TRIGGER enforce_products_plan_limit
    BEFORE INSERT ON public.products
    FOR EACH ROW
    WHEN (NEW.parent_id IS NULL)
    EXECUTE FUNCTION public.enforce_plan_limit('products');

COMMIT;
