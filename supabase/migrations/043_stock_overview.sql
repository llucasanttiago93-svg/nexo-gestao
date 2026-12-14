-- ============================================================
-- 043_stock_overview.sql
-- Nexo Gestão
--
-- Tela "Estoque":
--   1. novos tipos de movimento: entrada avulsa, perda/avaria e
--      uso interno (saída que não é venda);
--   2. função register_stock_movement para lançar esses movimentos
--      (permissão "Ajustar estoque"); nunca deixa o estoque negativo;
--   3. função stock_summary: quantas unidades, quanto vale o estoque
--      (pelo custo e pelo preço de venda), zerados e no mínimo.
--
-- Rode depois da 042.
-- ============================================================

BEGIN;

ALTER TABLE public.stock_movements DROP CONSTRAINT IF EXISTS stock_movements_type_check;
ALTER TABLE public.stock_movements ADD CONSTRAINT stock_movements_type_check
    CHECK (type IN (
        'initial', 'sale', 'sale_cancel', 'purchase', 'adjustment', 'return',
        'manual_in', 'loss', 'internal_use'
    ));

CREATE INDEX IF NOT EXISTS stock_movements_type_idx
    ON public.stock_movements(organization_id, type, created_at DESC);

-- ------------------------------------------------------------
-- Entrada ou saída avulsa. Quantidade sempre positiva; o tipo diz o sentido.
-- Devolve o estoque novo.
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.register_stock_movement(
    p_product_id uuid,
    p_kind text,
    p_quantity integer,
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
    v_delta integer;
BEGIN
    IF auth.uid() IS NULL OR v_organization_id IS NULL THEN
        RAISE EXCEPTION 'Usuário não autenticado.';
    END IF;

    IF NOT public.has_permission('inventory', 'edit') THEN
        RAISE EXCEPTION 'Você não tem permissão para mexer no estoque.';
    END IF;

    IF p_kind NOT IN ('manual_in', 'loss', 'internal_use') THEN
        RAISE EXCEPTION 'Tipo de movimento inválido.';
    END IF;

    IF p_quantity IS NULL OR p_quantity <= 0 THEN
        RAISE EXCEPTION 'Informe uma quantidade maior que zero.';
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
        RAISE EXCEPTION 'Lance o movimento em cada variação.';
    END IF;

    v_delta := CASE WHEN p_kind = 'manual_in' THEN p_quantity ELSE -p_quantity END;

    IF v_product.stock + v_delta < 0 THEN
        RAISE EXCEPTION 'A saída (%) é maior que o estoque (%).', p_quantity, v_product.stock;
    END IF;

    UPDATE public.products
    SET stock = stock + v_delta,
        updated_at = now()
    WHERE id = p_product_id;

    PERFORM public.record_stock_movement(p_product_id, p_kind, v_delta, NULL, p_notes);

    RETURN v_product.stock + v_delta;
END;
$$;

REVOKE ALL ON FUNCTION public.register_stock_movement(uuid, text, integer, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.register_stock_movement(uuid, text, integer, text) TO authenticated;

-- ------------------------------------------------------------
-- Resumo do estoque (produtos ativos; o produto com variações
-- conta pelas variações). Estoque negativo vale zero no valor.
-- "No mínimo" usa a mesma regra do filtro da lista de produtos.
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.stock_summary()
RETURNS TABLE (
    products_count integer,
    units bigint,
    cost_value numeric,
    sale_value numeric,
    out_count integer,
    low_count integer
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
    SELECT
        count(*)::integer,
        coalesce(sum(greatest(stock, 0)), 0)::bigint,
        coalesce(sum(greatest(stock, 0) * coalesce(cost_price, 0)), 0),
        coalesce(sum(greatest(stock, 0) * price), 0),
        count(*) FILTER (WHERE stock <= 0)::integer,
        count(*) FILTER (WHERE stock <= coalesce(min_stock, 0))::integer
    FROM public.products
    WHERE organization_id = public.get_user_organization_id()
      AND status = 'active'
      AND NOT has_variations;
$$;

REVOKE ALL ON FUNCTION public.stock_summary() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.stock_summary() TO authenticated;

COMMIT;
