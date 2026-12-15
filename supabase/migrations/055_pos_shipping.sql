-- 055: PDV com frete (venda para entregar, com o valor calculado pelos Correios ou digitado).
-- A função ganha p_shipping; a versão antiga (sem frete) sai para não ficarem duas.

DROP FUNCTION IF EXISTS public.finish_pos_sale(uuid, jsonb, jsonb, uuid, numeric, text, date);

CREATE OR REPLACE FUNCTION public.finish_pos_sale(
    p_session_id uuid,
    p_items jsonb,
    p_payments jsonb,
    p_customer_id uuid DEFAULT NULL,
    p_discount numeric DEFAULT 0,
    p_notes text DEFAULT NULL,
    p_due_date date DEFAULT NULL,
    p_shipping numeric DEFAULT 0
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_session public.pos_sessions%rowtype := public.require_open_pos_session(p_session_id);
    v_user_id uuid := auth.uid();
    v_organization_id uuid := v_session.organization_id;
    v_customer_id uuid := p_customer_id;
    v_payment jsonb;
    v_paid numeric(12,2) := 0;
    v_on_account numeric(12,2) := 0;
    v_credit numeric(12,2) := 0;
    v_to_receive numeric(12,2);
    v_part numeric(12,2);
    v_count integer;
    v_method text;
    v_order_id uuid;
    v_order public.orders%rowtype;
    v_account_id uuid;
    v_installment record;
BEGIN
    IF NOT public.has_permission('orders', 'create') THEN
        RAISE EXCEPTION 'Você não tem permissão para registrar vendas.';
    END IF;

    IF coalesce(p_shipping, 0) < 0 THEN
        RAISE EXCEPTION 'O frete não pode ser negativo.';
    END IF;

    IF p_payments IS NULL OR jsonb_typeof(p_payments) <> 'array' OR jsonb_array_length(p_payments) = 0 THEN
        RAISE EXCEPTION 'Escolha a forma de pagamento.';
    END IF;

    FOR v_payment IN SELECT * FROM jsonb_array_elements(p_payments) LOOP
        IF coalesce(v_payment->>'method', '') NOT IN ('cash', 'pix', 'debit_card', 'credit_card', 'other', 'on_account', 'customer_credit') THEN
            RAISE EXCEPTION 'Forma de pagamento inválida.';
        END IF;
        IF coalesce((v_payment->>'amount')::numeric, 0) <= 0 THEN
            RAISE EXCEPTION 'Cada forma de pagamento precisa de um valor maior que zero.';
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
    IF v_on_account > 0 AND p_due_date IS NOT NULL AND p_due_date < current_date THEN
        RAISE EXCEPTION 'O vencimento do fiado não pode ser uma data que já passou.';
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

    -- Cliente: o informado ou o "Consumidor final" da empresa
    IF v_customer_id IS NULL THEN
        SELECT id INTO v_customer_id
        FROM public.customers
        WHERE organization_id = v_organization_id AND name = 'Consumidor final'
        ORDER BY created_at
        LIMIT 1;

        IF v_customer_id IS NULL THEN
            INSERT INTO public.customers (user_id, organization_id, name, notes)
            VALUES (v_user_id, v_organization_id, 'Consumidor final', 'Criado automaticamente pelo PDV.')
            RETURNING id INTO v_customer_id;
        END IF;
    END IF;

    v_order_id := public.create_order_with_items(v_customer_id, p_items, p_discount, coalesce(p_shipping, 0), v_method, p_notes);

    SELECT * INTO v_order FROM public.orders WHERE id = v_order_id;
    IF abs(v_paid - v_order.total) > 0.009 THEN
        RAISE EXCEPTION 'A soma dos pagamentos (%) é diferente do total da venda (%).',
            to_char(v_paid, 'FM999999990.00'), to_char(v_order.total, 'FM999999990.00');
    END IF;

    INSERT INTO public.order_payments (organization_id, order_id, method, amount)
    SELECT v_organization_id, v_order_id, p->>'method', round((p->>'amount')::numeric, 2)
    FROM jsonb_array_elements(p_payments) AS p;

    -- Recebimento: o dinheiro de agora entra na conta padrão, o crédito abate sem dinheiro novo,
    -- e o fiado fica em aberto.
    v_account_id := public.get_or_create_default_finance_account();
    v_to_receive := v_paid - v_on_account - v_credit;

    FOR v_installment IN
        SELECT i.id
        FROM public.accounts_receivable_installments i
        JOIN public.accounts_receivable r ON r.id = i.receivable_id
        WHERE r.order_id = v_order_id
          AND r.organization_id = v_organization_id
          AND i.status <> 'paid'
        ORDER BY i.installment_number
    LOOP
        SELECT round(amount - paid_amount, 2) INTO v_part FROM public.accounts_receivable_installments WHERE id = v_installment.id;
        IF v_to_receive > 0 AND v_part > 0 THEN
            PERFORM public.pay_receivable_installment(v_installment.id, v_account_id, least(v_part, v_to_receive));
            v_to_receive := v_to_receive - least(v_part, v_to_receive);
        END IF;

        SELECT round(amount - paid_amount, 2) INTO v_part FROM public.accounts_receivable_installments WHERE id = v_installment.id;
        IF v_credit > 0 AND v_part > 0 THEN
            PERFORM public.apply_credit_to_installment(v_installment.id, p_customer_id, least(v_part, v_credit));
            v_credit := v_credit - least(v_part, v_credit);
        END IF;
    END LOOP;

    IF v_on_account > 0 THEN
        UPDATE public.accounts_receivable_installments i
        SET due_date = coalesce(p_due_date, current_date + 30),
            payment_method = 'on_account',
            updated_at = now()
        FROM public.accounts_receivable r
        WHERE r.id = i.receivable_id
          AND r.order_id = v_order_id
          AND i.status <> 'paid';
    END IF;

    UPDATE public.orders
    -- Venda com frete ainda vai ser enviada: fica "Processando" até sair a entrega.
    SET status = CASE WHEN coalesce(p_shipping, 0) > 0 THEN 'processing' ELSE 'completed' END,
        payment_status = CASE
            WHEN v_on_account = 0 THEN 'paid'
            WHEN v_on_account < v_paid THEN 'partially_paid'
            ELSE 'pending'
        END,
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

REVOKE ALL ON FUNCTION public.finish_pos_sale(uuid, jsonb, jsonb, uuid, numeric, text, date, numeric) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.finish_pos_sale(uuid, jsonb, jsonb, uuid, numeric, text, date, numeric) TO authenticated;

NOTIFY pgrst, 'reload schema';
