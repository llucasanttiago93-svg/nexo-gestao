-- ============================================================
-- 045_bling_import_fixes.sql
-- Nexo Gestão
--
-- 1. Importar do Bling: código de barras que já existe na empresa
--    fica vazio no produto novo (o Nexo não aceita repetido; antes
--    o lote inteiro parava).
-- 2. Categoria do financeiro com o mesmo nome de uma que já existe
--    (mesmo sendo de entrada x saída) não é criada de novo.
-- 3. CORREÇÃO: a tela Assinatura não conseguia ler a assinatura
--    da empresa (faltava permissão de leitura na tabela).
--
-- Rode depois da 044.
-- ============================================================

BEGIN;

GRANT SELECT ON public.organization_subscriptions TO authenticated;

CREATE OR REPLACE FUNCTION public.bling_import_products(p_rows jsonb)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_org uuid := public.bling_import_begin();
    v_row jsonb;
    v_sku text;
    v_barcode text;
    v_count integer := 0;
BEGIN
    FOR v_row IN SELECT * FROM jsonb_array_elements(p_rows) LOOP
        CONTINUE WHEN EXISTS (
            SELECT 1 FROM public.products WHERE organization_id = v_org AND import_ref = v_row ->> 'ref'
        );

        v_sku := nullif(btrim(v_row ->> 'sku'), '');

        -- Mesmo código já cadastrado (ex.: importado antes à mão): só liga ao Bling.
        IF v_sku IS NOT NULL AND EXISTS (SELECT 1 FROM public.products WHERE organization_id = v_org AND sku = v_sku) THEN
            UPDATE public.products SET import_ref = coalesce(import_ref, v_row ->> 'ref')
            WHERE organization_id = v_org AND sku = v_sku;
            CONTINUE;
        END IF;

        v_barcode := nullif(v_row ->> 'barcode', '');
        IF v_barcode IS NOT NULL AND EXISTS (
            SELECT 1 FROM public.products WHERE organization_id = v_org AND barcode = v_barcode
        ) THEN
            v_barcode := NULL;
        END IF;

        INSERT INTO public.products (
            organization_id, user_id, name, sku, price, cost_price, stock, min_stock,
            unit, ncm, cest, barcode, origin, status, category_id, import_ref
        ) VALUES (
            v_org, auth.uid(),
            left(v_row ->> 'name', 200),
            coalesce(v_sku, 'BLING-' || (v_row ->> 'ref')),
            greatest(coalesce((v_row ->> 'price')::numeric, 0), 0),
            greatest(coalesce((v_row ->> 'cost')::numeric, 0), 0),
            greatest(coalesce((v_row ->> 'stock')::integer, 0), 0),
            greatest(coalesce((v_row ->> 'min_stock')::integer, 0), 0),
            coalesce(nullif(v_row ->> 'unit', ''), 'UN'),
            nullif(v_row ->> 'ncm', ''),
            nullif(v_row ->> 'cest', ''),
            v_barcode,
            coalesce((v_row ->> 'origin')::integer, 0),
            CASE WHEN (v_row ->> 'active')::boolean THEN 'active' ELSE 'inactive' END,
            public.bling_category_path(v_org, v_row ->> 'category'),
            v_row ->> 'ref'
        );
        v_count := v_count + 1;
    END LOOP;

    RETURN v_count;
END;
$$;

CREATE OR REPLACE FUNCTION public.bling_import_finance_setup(p_accounts jsonb, p_categories jsonb)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_org uuid := public.bling_import_begin();
    v_count integer := 0;
    v_added integer;
BEGIN
    INSERT INTO public.finance_accounts (organization_id, user_id, name, type, initial_balance, current_balance, is_active)
    SELECT DISTINCT ON (lower(btrim(a ->> 'name')))
        v_org, auth.uid(), left(btrim(a ->> 'name'), 100), a ->> 'type', 0, 0, true
    FROM jsonb_array_elements(p_accounts) a
    WHERE nullif(btrim(a ->> 'name'), '') IS NOT NULL
      AND NOT EXISTS (
          SELECT 1 FROM public.finance_accounts f
          WHERE (f.organization_id = v_org OR f.user_id = auth.uid())
            AND lower(btrim(f.name)) = lower(btrim(a ->> 'name'))
      );
    GET DIAGNOSTICS v_added = ROW_COUNT;
    v_count := v_count + v_added;

    INSERT INTO public.finance_categories (organization_id, user_id, name, type, is_active)
    SELECT DISTINCT ON (lower(btrim(c ->> 'name')))
        v_org, auth.uid(), left(btrim(c ->> 'name'), 100), c ->> 'type', true
    FROM jsonb_array_elements(p_categories) c
    WHERE nullif(btrim(c ->> 'name'), '') IS NOT NULL
      AND NOT EXISTS (
          SELECT 1 FROM public.finance_categories f
          WHERE (f.organization_id = v_org OR f.user_id = auth.uid())
            AND lower(btrim(f.name)) = lower(btrim(c ->> 'name'))
      );
    GET DIAGNOSTICS v_added = ROW_COUNT;

    RETURN v_count + v_added;
END;
$$;

COMMIT;
