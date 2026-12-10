-- ============================================================
-- 027_stock_movements.sql
-- Nexo Gestão
--
-- Histórico de estoque: cada entrada e saída de cada produto.
--   1. tabela stock_movements (só leitura para o app);
--   2. registra sozinho: estoque inicial, venda, compra,
--      cancelamento de pedido e ajuste manual;
--   3. CORREÇÃO: cancelar um pedido agora devolve os produtos ao
--      estoque (e reativar um pedido cancelado baixa de novo);
--   4. função adjust_product_stock para o ajuste manual
--      (permissão "Ajustar estoque").
--
-- Rode depois da 026 (variações). Se a 025 (compras) já rodou,
-- as compras também entram no histórico.
-- ============================================================

BEGIN;

-- ------------------------------------------------------------
-- 1. Tabela
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.stock_movements (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,

    type text NOT NULL CHECK (type IN ('initial', 'sale', 'sale_cancel', 'purchase', 'adjustment')),
    quantity integer NOT NULL CHECK (quantity <> 0),
    stock_after integer,
    reference_id uuid,
    notes text,

    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS stock_movements_product_idx
    ON public.stock_movements(product_id, created_at DESC);

CREATE INDEX IF NOT EXISTS stock_movements_organization_idx
    ON public.stock_movements(organization_id, created_at DESC);

GRANT SELECT ON public.stock_movements TO authenticated;

ALTER TABLE public.stock_movements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Members can view organization stock movements" ON public.stock_movements;
CREATE POLICY "Members can view organization stock movements"
ON public.stock_movements
FOR SELECT
TO authenticated
USING (organization_id = public.get_user_organization_id());

-- ------------------------------------------------------------
-- 2. Função interna que grava um movimento
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.record_stock_movement(
    p_product_id uuid,
    p_type text,
    p_quantity integer,
    p_reference_id uuid DEFAULT NULL,
    p_notes text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_product record;
BEGIN
    IF p_quantity IS NULL OR p_quantity = 0 THEN
        RETURN;
    END IF;

    SELECT organization_id, stock INTO v_product
    FROM public.products
    WHERE id = p_product_id;

    IF NOT FOUND THEN
        RETURN;
    END IF;

    INSERT INTO public.stock_movements (
        organization_id, product_id, user_id, type,
        quantity, stock_after, reference_id, notes
    )
    VALUES (
        v_product.organization_id, p_product_id, auth.uid(), p_type,
        p_quantity, v_product.stock, p_reference_id, NULLIF(trim(p_notes), '')
    );
END;
$$;

REVOKE ALL ON FUNCTION public.record_stock_movement(uuid, text, integer, uuid, text) FROM PUBLIC;

-- ------------------------------------------------------------
-- 3. Estoque inicial (produto cadastrado já com estoque)
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.stock_movement_on_product_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF NEW.stock > 0 AND NOT NEW.has_variations THEN
        PERFORM public.record_stock_movement(NEW.id, 'initial', NEW.stock);
    END IF;

    RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS stock_movement_on_product_insert ON public.products;
CREATE TRIGGER stock_movement_on_product_insert
    AFTER INSERT ON public.products
    FOR EACH ROW EXECUTE FUNCTION public.stock_movement_on_product_insert();

-- ------------------------------------------------------------
-- 4. Venda: o item é gravado ANTES da baixa no estoque
--    (create_order_with_items), por isso o saldo é estoque - quantidade.
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.stock_movement_on_order_item()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.stock_movements (
        organization_id, product_id, user_id, type,
        quantity, stock_after, reference_id
    )
    SELECT p.organization_id, p.id, auth.uid(), 'sale',
           -NEW.quantity, p.stock - NEW.quantity, NEW.order_id
    FROM public.products p
    WHERE p.id = NEW.product_id;

    RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS stock_movement_on_order_item ON public.order_items;
CREATE TRIGGER stock_movement_on_order_item
    AFTER INSERT ON public.order_items
    FOR EACH ROW EXECUTE FUNCTION public.stock_movement_on_order_item();

-- ------------------------------------------------------------
-- 5. Compra: a entrada no estoque acontece ANTES do item (create_purchase)
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.stock_movement_on_purchase_item()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    PERFORM public.record_stock_movement(NEW.product_id, 'purchase', NEW.quantity, NEW.purchase_id);

    RETURN NULL;
END;
$$;

DO $$
BEGIN
    IF to_regclass('public.purchase_items') IS NOT NULL THEN
        DROP TRIGGER IF EXISTS stock_movement_on_purchase_item ON public.purchase_items;
        CREATE TRIGGER stock_movement_on_purchase_item
            AFTER INSERT ON public.purchase_items
            FOR EACH ROW EXECUTE FUNCTION public.stock_movement_on_purchase_item();
    END IF;
END
$$;

-- ------------------------------------------------------------
-- 6. Cancelar pedido devolve ao estoque; reativar baixa de novo
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.restock_on_order_status()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_item record;
    v_cancelling boolean := NEW.status = 'cancelled' AND OLD.status <> 'cancelled';
    v_reactivating boolean := OLD.status = 'cancelled' AND NEW.status <> 'cancelled';
    v_sign integer;
BEGIN
    IF NOT (v_cancelling OR v_reactivating) THEN
        RETURN NEW;
    END IF;

    v_sign := CASE WHEN v_cancelling THEN 1 ELSE -1 END;

    FOR v_item IN
        SELECT oi.product_id, oi.quantity, oi.product_name
        FROM public.order_items oi
        WHERE oi.order_id = NEW.id
          AND oi.product_id IS NOT NULL
    LOOP
        IF v_reactivating AND EXISTS (
            SELECT 1 FROM public.products
            WHERE id = v_item.product_id AND stock < v_item.quantity
        ) THEN
            RAISE EXCEPTION 'Estoque insuficiente de "%" para reativar o pedido.', v_item.product_name;
        END IF;

        UPDATE public.products
        SET stock = stock + v_sign * v_item.quantity,
            updated_at = now()
        WHERE id = v_item.product_id
          AND organization_id = NEW.organization_id;

        IF FOUND THEN
            PERFORM public.record_stock_movement(
                v_item.product_id,
                CASE WHEN v_cancelling THEN 'sale_cancel' ELSE 'sale' END,
                v_sign * v_item.quantity,
                NEW.id,
                CASE WHEN v_cancelling THEN 'Pedido cancelado' ELSE 'Pedido reativado' END
            );
        END IF;
    END LOOP;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS restock_on_order_status ON public.orders;
CREATE TRIGGER restock_on_order_status
    AFTER UPDATE OF status ON public.orders
    FOR EACH ROW EXECUTE FUNCTION public.restock_on_order_status();

-- ------------------------------------------------------------
-- 7. Ajuste manual de estoque
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.adjust_product_stock(
    p_product_id uuid,
    p_new_stock integer,
    p_notes text DEFAULT NULL
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_organization_id uuid := public.get_user_organization_id();
    v_product record;
    v_difference integer;
BEGIN
    IF auth.uid() IS NULL OR v_organization_id IS NULL THEN
        RAISE EXCEPTION 'Usuário não autenticado.';
    END IF;

    IF NOT public.has_permission('inventory', 'edit') THEN
        RAISE EXCEPTION 'Você não tem permissão para ajustar o estoque.';
    END IF;

    IF p_new_stock IS NULL OR p_new_stock < 0 THEN
        RAISE EXCEPTION 'O estoque não pode ser negativo.';
    END IF;

    SELECT id, stock, has_variations INTO v_product
    FROM public.products
    WHERE id = p_product_id
      AND organization_id = v_organization_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Produto não encontrado.';
    END IF;

    IF v_product.has_variations THEN
        RAISE EXCEPTION 'Ajuste o estoque de cada variação.';
    END IF;

    v_difference := p_new_stock - v_product.stock;

    IF v_difference = 0 THEN
        RAISE EXCEPTION 'O estoque já é %.', p_new_stock;
    END IF;

    UPDATE public.products
    SET stock = p_new_stock,
        updated_at = now()
    WHERE id = p_product_id;

    PERFORM public.record_stock_movement(p_product_id, 'adjustment', v_difference, NULL, p_notes);

    RETURN v_difference;
END;
$$;

REVOKE ALL ON FUNCTION public.adjust_product_stock(uuid, integer, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.adjust_product_stock(uuid, integer, text) TO authenticated;

COMMIT;
