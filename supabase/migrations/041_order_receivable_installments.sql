-- Lançar a cobrança de um pedido no financeiro, à vista ou parcelada (como a "condição de pagamento" do Bling).
-- Ex.: 3 parcelas, a primeira em 30 dias, a cada 30 dias. Os centavos que sobram da divisão vão na última parcela.
-- Se o pedido já tem conta a receber, devolve a que existe (não duplica).

CREATE OR REPLACE FUNCTION public.create_order_receivable(
    p_order_id uuid,
    p_installments integer,
    p_first_due_date date,
    p_interval_days integer,
    p_payment_method text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
    v_user_id uuid := auth.uid();
    v_organization_id uuid := public.get_user_organization_id();
    v_order public.orders%ROWTYPE;
    v_receivable_id uuid;
    v_category_id uuid;
    v_base numeric(12, 2);
    v_amount numeric(12, 2);
    v_index integer;
BEGIN
    IF v_user_id IS NULL OR v_organization_id IS NULL THEN
        RAISE EXCEPTION 'Entre novamente no sistema para continuar.';
    END IF;

    IF NOT public.has_permission('orders', 'edit') THEN
        RAISE EXCEPTION 'Você não tem permissão para lançar a cobrança de pedidos.';
    END IF;

    IF p_installments IS NULL OR p_installments < 1 OR p_installments > 24 THEN
        RAISE EXCEPTION 'Escolha de 1 a 24 parcelas.';
    END IF;

    IF p_interval_days IS NULL OR p_interval_days < 1 OR p_interval_days > 365 THEN
        RAISE EXCEPTION 'O intervalo entre as parcelas deve ser de 1 a 365 dias.';
    END IF;

    SELECT * INTO v_order
    FROM public.orders
    WHERE id = p_order_id AND organization_id = v_organization_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Pedido não encontrado.';
    END IF;

    IF v_order.status = 'cancelled' THEN
        RAISE EXCEPTION 'Este pedido está cancelado: não dá para lançar cobrança.';
    END IF;

    IF v_order.total <= 0 THEN
        RAISE EXCEPTION 'O pedido não tem valor para cobrar.';
    END IF;

    SELECT id INTO v_receivable_id
    FROM public.accounts_receivable
    WHERE order_id = p_order_id AND organization_id = v_organization_id
    LIMIT 1;

    IF v_receivable_id IS NOT NULL THEN
        RETURN v_receivable_id;
    END IF;

    SELECT id INTO v_category_id
    FROM public.finance_categories
    WHERE organization_id = v_organization_id AND name = 'Vendas' AND is_active = true
    LIMIT 1;

    INSERT INTO public.accounts_receivable (
        user_id, organization_id, customer_id, order_id, description, category_id, total_amount, status
    )
    VALUES (
        v_user_id, v_organization_id, v_order.customer_id, v_order.id,
        'Pedido #' || v_order.order_number, v_category_id, v_order.total, 'open'
    )
    RETURNING id INTO v_receivable_id;

    v_base := trunc(v_order.total / p_installments, 2);

    FOR v_index IN 1..p_installments LOOP
        v_amount := CASE
            WHEN v_index = p_installments THEN v_order.total - v_base * (p_installments - 1)
            ELSE v_base
        END;

        INSERT INTO public.accounts_receivable_installments (
            receivable_id, organization_id, installment_number, due_date, amount, paid_amount, status, payment_method
        )
        VALUES (
            v_receivable_id, v_organization_id, v_index,
            p_first_due_date + (v_index - 1) * p_interval_days,
            v_amount, 0, 'open', nullif(p_payment_method, '')
        );
    END LOOP;

    RETURN v_receivable_id;
END;
$$;

REVOKE ALL ON FUNCTION public.create_order_receivable(uuid, integer, date, integer, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_order_receivable(uuid, integer, date, integer, text) TO authenticated;
