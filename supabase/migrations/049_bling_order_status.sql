-- ============================================================
-- 049_bling_order_status.sql
-- Nexo Gestão
--
-- Situação das vendas do Bling. O backup não traz a situação do pedido:
--   * pedido com todas as contas a receber canceladas → "Cancelado";
--   * se a planilha um dia trouxer a coluna Situação, ela vale
--     (Em aberto/Em digitação/Nova → Pendente, Em andamento → Processando,
--      Entrega → Enviado, Cancelado → Cancelado, o resto → Concluído);
--   * sem nada disso → Concluído (como antes).
-- Importar de novo corrige os que entraram como "Concluído" sem ser.
-- Vendas antigas não mexem no estoque (modo importação), nem ao cancelar.
--
-- Rode depois da 048.
-- ============================================================

BEGIN;

-- Venda antiga do Bling é só histórico: nunca baixou o estoque nem entrou no caixa.
-- Cancelar ou reativar ela (na importação ou à mão) não devolve estoque nem estorna dinheiro.
DROP TRIGGER IF EXISTS restock_on_order_status ON public.orders;
CREATE TRIGGER restock_on_order_status
    AFTER UPDATE OF status ON public.orders
    FOR EACH ROW WHEN (NEW.import_ref IS NULL AND NOT public.is_importing())
    EXECUTE FUNCTION public.restock_on_order_status();

DROP TRIGGER IF EXISTS finance_on_order_status ON public.orders;
CREATE TRIGGER finance_on_order_status
    AFTER UPDATE OF status ON public.orders
    FOR EACH ROW WHEN (NEW.import_ref IS NULL AND NOT public.is_importing())
    EXECUTE FUNCTION public.finance_on_order_status();

CREATE OR REPLACE FUNCTION public.bling_import_orders(p_rows jsonb)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_org uuid := public.bling_import_begin();
    v_row jsonb;
    v_order_id uuid;
    v_existing uuid;
    v_date timestamptz;
    v_subtotal numeric;
    v_count integer := 0;
    v_status text;
BEGIN
    FOR v_row IN SELECT * FROM jsonb_array_elements(p_rows) LOOP
        v_status := CASE
            WHEN v_row ->> 'status' IN ('pending', 'processing', 'shipped', 'completed', 'cancelled') THEN v_row ->> 'status'
            ELSE 'completed'
        END;

        SELECT id INTO v_existing
        FROM public.orders WHERE organization_id = v_org AND import_ref = v_row ->> 'ref';

        -- Já importada: liga ao cliente, se tinha ficado sem, e corrige a situação
        -- de quem entrou como "Concluído" sem ser (quem foi mudado à mão no Nexo fica como está).
        IF v_existing IS NOT NULL THEN
            UPDATE public.orders
            SET customer_id = public.bling_buyer_customer(v_org, v_row)
            WHERE id = v_existing AND customer_id IS NULL;

            UPDATE public.orders
            SET status = v_status
            WHERE id = v_existing AND status = 'completed' AND v_status <> 'completed';
            CONTINUE;
        END IF;

        v_date := ((v_row ->> 'date') || ' 12:00:00-03')::timestamptz;
        SELECT coalesce(sum(greatest((i ->> 'total')::numeric, 0)), 0) INTO v_subtotal
        FROM jsonb_array_elements(v_row -> 'items') i;

        INSERT INTO public.orders (
            organization_id, user_id, customer_id, status, payment_status, payment_method,
            subtotal, discount, shipping, total, notes, created_at, updated_at, import_ref
        ) VALUES (
            v_org, auth.uid(),
            public.bling_buyer_customer(v_org, v_row),
            v_status,
            coalesce(nullif(v_row ->> 'payment_status', ''), 'paid'),
            nullif(v_row ->> 'payment_method', ''),
            v_subtotal,
            greatest(coalesce((v_row ->> 'discount')::numeric, 0), 0),
            greatest(coalesce((v_row ->> 'shipping')::numeric, 0), 0),
            greatest(coalesce((v_row ->> 'total')::numeric, 0), 0),
            nullif(v_row ->> 'notes', ''),
            v_date, v_date,
            v_row ->> 'ref'
        )
        RETURNING id INTO v_order_id;

        INSERT INTO public.order_items (
            organization_id, order_id, product_id, product_name, sku,
            quantity, unit_price, total_price, created_at
        )
        SELECT
            v_org, v_order_id,
            public.bling_find_product(v_org, i ->> 'sku', i ->> 'name'),
            left(coalesce(nullif(i ->> 'name', ''), 'Produto'), 200),
            nullif(i ->> 'sku', ''),
            greatest(coalesce((i ->> 'quantity')::integer, 1), 1),
            greatest(coalesce((i ->> 'unit_price')::numeric, 0), 0),
            greatest(coalesce((i ->> 'total')::numeric, 0), 0),
            v_date
        FROM jsonb_array_elements(v_row -> 'items') i;

        v_count := v_count + 1;
    END LOOP;

    RETURN v_count;
END;
$$;

COMMIT;
