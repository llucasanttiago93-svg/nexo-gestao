-- ============================================================
-- 038_adjust_product_prices.sql
-- Reajuste de preços em lote (como no Bling): aumenta ou diminui
-- o preço de venda em %, de todos os produtos ou de uma categoria
-- (com as subcategorias), numa transação só.
-- Arredondamento:
--   cents  = centavos normais (ex.: 54,89)
--   ninety = termina em ,90 (ex.: 54,90)
--   whole  = valor inteiro (ex.: 55,00)
-- A mesma conta existe em products.rules.ts (adjustPrice), para a prévia.
-- ============================================================

BEGIN;

CREATE OR REPLACE FUNCTION public.adjust_product_prices(
    p_percent numeric,
    p_rounding text DEFAULT 'cents',
    p_category_ids uuid[] DEFAULT NULL
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_organization_id uuid := public.get_user_organization_id();
    v_count integer;
BEGIN
    IF auth.uid() IS NULL OR v_organization_id IS NULL THEN
        RAISE EXCEPTION 'Entre no sistema para reajustar os preços.';
    END IF;
    IF NOT public.has_permission('products', 'edit') THEN
        RAISE EXCEPTION 'Você não tem permissão para mudar preços.';
    END IF;
    IF p_percent IS NULL OR p_percent = 0 OR p_percent <= -90 OR p_percent > 500 THEN
        RAISE EXCEPTION 'Informe um reajuste entre -90%% e 500%% (diferente de zero).';
    END IF;
    IF coalesce(p_rounding, '') NOT IN ('cents', 'ninety', 'whole') THEN
        RAISE EXCEPTION 'Escolha como arredondar o preço.';
    END IF;

    WITH targets AS (
        SELECT p.id, p.price * (1 + p_percent / 100) AS raw
        FROM public.products p
        LEFT JOIN public.products parent ON parent.id = p.parent_id
        WHERE p.organization_id = v_organization_id
          AND (
              p_category_ids IS NULL
              OR coalesce(p.category_id, parent.category_id) = ANY (p_category_ids)
          )
    )
    UPDATE public.products p
    SET price = greatest(
            CASE p_rounding
                WHEN 'ninety' THEN floor(t.raw) + 0.90
                WHEN 'whole' THEN round(t.raw)
                ELSE round(t.raw, 2)
            END,
            0.01),
        updated_at = now()
    FROM targets t
    WHERE p.id = t.id;

    GET DIAGNOSTICS v_count = ROW_COUNT;
    RETURN v_count;
END;
$$;

REVOKE ALL ON FUNCTION public.adjust_product_prices(numeric, text, uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.adjust_product_prices(numeric, text, uuid[]) TO authenticated;

COMMIT;
