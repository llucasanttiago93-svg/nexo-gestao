-- ============================================================
-- 058_pos_finish_status.sql
-- Nexo Gestão
--
-- PDV: ao finalizar a venda, a pessoa escolhe a situação do pedido
-- (Concluído, Em processamento ou Enviado). finish_pos_sale ganha p_status;
-- sem ele, continua como antes (com entrega = Processando, sem entrega = Concluído).
--
-- Rode depois da 057.
-- ============================================================

BEGIN;

DROP FUNCTION IF EXISTS public.finish_pos_sale(uuid, jsonb, jsonb, uuid, numeric, text, date, numeric, uuid, text, jsonb);

CREATE OR REPLACE FUNCTION public.finish_pos_sale(
    p_session_id uuid,
    p_items jsonb,
    p_payments jsonb,
    p_customer_id uuid DEFAULT NULL,
    p_discount numeric DEFAULT 0,
    p_notes text DEFAULT NULL,
    p_due_date date DEFAULT NULL,
    p_shipping numeric DEFAULT 0,
    p_order_id uuid DEFAULT NULL,
    p_sales_channel text DEFAULT NULL,
    p_shipping_details jsonb DEFAULT NULL,
    p_status text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_session public.pos_sessions%rowtype := public.require_open_pos_session(p_session_id);
    v_organization_id uuid := v_session.organization_id;
    v_customer_id uuid;
    v_payment jsonb;
    v_paid numeric(12,2) := 0;
    v_on_account numeric(12,2) := 0;
    v_credit numeric(12,2) := 0;
    v_open numeric(12,2);
    v_count integer;
    v_method text;
    v_order_id uuid;
    v_order public.orders%rowtype;
    v_delivers boolean;
BEGIN
    IF NOT public.has_permission('orders', 'create') THEN
        RAISE EXCEPTION 'Você não tem permissão para registrar vendas.';
    END IF;

    IF p_status IS NOT NULL AND p_status NOT IN ('completed', 'processing', 'shipped') THEN
        RAISE EXCEPTION 'Escolha a situação do pedido: concluído, em processamento ou enviado.';
    END IF;

    IF p_payments IS NULL OR jsonb_typeof(p_payments) <> 'array' OR jsonb_array_length(p_payments) = 0 THEN
        RAISE EXCEPTION 'Escolha a forma de pagamento.';
    END IF;

    FOR v_payment IN SELECT * FROM jsonb_array_elements(p_payments) LOOP
        IF coalesce(v_payment->>'method', '') NOT IN ('cash', 'pix', 'debit_card', 'credit_card', 'other', 'on_account', 'customer_credit') THEN
            RAISE EXCEPTION 'Forma de pagamento inválida.';
        END IF;
        IF coalesce((v_payment->>'amount')::numeric, 0) <= 0 THEN
            RAISE EXCEPTION 'Cada parcela precisa de um valor maior que zero.';
        END IF;
        v_paid := v_paid + round((v_payment->>'amount')::numeric, 2);
        IF v_payment->>'method' = 'on_account' THEN
            v_on_account := v_on_account + round((v_payment->>'amount')::numeric, 2);
        ELSIF v_payment->>'method' = 'customer_credit' THEN
            v_credit := v_credit + round((v_payment->>'amount')::numeric, 2);
        END IF;
    END LOOP;

    -- Fiado e crédito precisam saber de quem é.
    IF (v_on_account > 0 OR v_credit > 0) AND p_customer_id IS NULL THEN
        RAISE EXCEPTION 'Para vender fiado ou usar crédito, escolha o cliente.';
    END IF;
    IF v_credit > 0 THEN
        PERFORM 1 FROM public.customers WHERE id = p_customer_id AND organization_id = v_organization_id FOR UPDATE;
        IF public.customer_credit_balance(p_customer_id) < v_credit THEN
            RAISE EXCEPTION 'O cliente tem só % de crédito.',
                to_char(public.customer_credit_balance(p_customer_id), 'FM999999990.00');
        END IF;
    END IF;

    v_count := jsonb_array_length(p_payments);
    v_method := CASE WHEN v_count = 1 THEN p_payments->0->>'method' ELSE 'multiple' END;
    v_customer_id := coalesce(p_customer_id, public.default_sale_customer(v_organization_id));

    IF p_order_id IS NULL THEN
        v_order_id := public.create_open_order(v_customer_id, p_items, p_discount, p_shipping, p_notes, v_method);
    ELSE
        PERFORM public.update_open_order(p_order_id, v_customer_id, p_items, p_discount, p_shipping, p_notes);
        v_order_id := p_order_id;
    END IF;
    PERFORM public.set_order_shipping_details(v_order_id, p_shipping_details);

    SELECT * INTO v_order FROM public.orders WHERE id = v_order_id;
    IF abs(v_paid - v_order.total) > 0.009 THEN
        RAISE EXCEPTION 'A soma das parcelas (%) é diferente do total da venda (%).',
            to_char(v_paid, 'FM999999990.00'), to_char(v_order.total, 'FM999999990.00');
    END IF;

    INSERT INTO public.order_payments (organization_id, order_id, method, amount)
    SELECT v_organization_id, v_order_id, p->>'method', round((p->>'amount')::numeric, 2)
    FROM jsonb_array_elements(p_payments) AS p;

    v_open := public.write_sale_installments(v_order_id, p_payments, p_customer_id, p_due_date);

    -- Situação escolhida ao finalizar; sem escolha: com entrega fica "Processando", sem entrega "Concluído".
    v_delivers := coalesce(p_shipping, 0) > 0 OR coalesce(p_shipping_details ->> 'mode', 'none') <> 'none';

    UPDATE public.orders
    SET status = coalesce(p_status, CASE WHEN v_delivers THEN 'processing' ELSE 'completed' END),
        payment_status = CASE
            WHEN v_open = 0 THEN 'paid'
            WHEN v_open < v_paid THEN 'partially_paid'
            ELSE 'pending'
        END,
        payment_method = v_method,
        sales_channel = coalesce(nullif(p_sales_channel, ''), sales_channel, 'store'),
        pos_session_id = v_session.id,
        updated_at = now()
    WHERE id = v_order_id
    RETURNING * INTO v_order;

    RETURN jsonb_build_object(
        'order_id', v_order.id,
        'order_number', v_order.order_number,
        'total', v_order.total
    );
END;
$$;

REVOKE ALL ON FUNCTION public.finish_pos_sale(uuid, jsonb, jsonb, uuid, numeric, text, date, numeric, uuid, text, jsonb, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.finish_pos_sale(uuid, jsonb, jsonb, uuid, numeric, text, date, numeric, uuid, text, jsonb, text) TO authenticated;

COMMIT;

NOTIFY pgrst, 'reload schema';
