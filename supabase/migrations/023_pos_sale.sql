-- ============================================================
-- 023_pos_sale.sql
-- Nexo Gestão
--
-- Venda no PDV (frente de caixa) numa transação só:
--   1. usa o cliente informado ou o "Consumidor final" da empresa;
--   2. cria o pedido com os itens e baixa o estoque
--      (create_order_with_items, que também gera a conta a receber);
--   3. dá baixa na conta a receber, lançando a entrada no caixa;
--   4. marca o pedido como concluído e pago.
-- Se qualquer passo falhar, nada é gravado.
--
-- Rode depois da 019 (funções filtram pela empresa).
-- ============================================================

BEGIN;

CREATE OR REPLACE FUNCTION public.create_pos_sale(
    p_items jsonb,
    p_payment_method text,
    p_customer_id uuid DEFAULT NULL,
    p_discount numeric DEFAULT 0,
    p_financial_account_id uuid DEFAULT NULL,
    p_notes text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_user_id uuid := auth.uid();
    v_organization_id uuid := public.get_user_organization_id();
    v_customer_id uuid := p_customer_id;
    v_order_id uuid;
    v_account_id uuid;
    v_installment record;
    v_order public.orders%rowtype;
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Usuário não autenticado.';
    END IF;

    IF v_organization_id IS NULL THEN
        RAISE EXCEPTION 'Usuário não possui uma organização.';
    END IF;

    IF NOT public.has_permission('orders', 'create') THEN
        RAISE EXCEPTION 'Você não tem permissão para registrar vendas.';
    END IF;

    IF nullif(trim(coalesce(p_payment_method, '')), '') IS NULL THEN
        RAISE EXCEPTION 'Escolha a forma de pagamento.';
    END IF;

    -- 1. Cliente: o informado ou o "Consumidor final" da empresa
    IF v_customer_id IS NULL THEN
        SELECT id INTO v_customer_id
        FROM public.customers
        WHERE organization_id = v_organization_id
          AND name = 'Consumidor final'
        ORDER BY created_at
        LIMIT 1;

        IF v_customer_id IS NULL THEN
            INSERT INTO public.customers (user_id, organization_id, name, notes)
            VALUES (v_user_id, v_organization_id, 'Consumidor final', 'Criado automaticamente pelo PDV.')
            RETURNING id INTO v_customer_id;
        END IF;
    END IF;

    -- 2. Pedido, itens, estoque e conta a receber
    v_order_id := public.create_order_with_items(
        v_customer_id,
        p_items,
        p_discount,
        0,
        p_payment_method,
        p_notes
    );

    -- 3. Recebimento: entra na conta escolhida ou na conta padrão da empresa
    v_account_id := coalesce(p_financial_account_id, public.get_or_create_default_finance_account());

    FOR v_installment IN
        SELECT i.id, i.amount - coalesce(i.paid_amount, 0) AS remaining
        FROM public.accounts_receivable_installments i
        JOIN public.accounts_receivable r ON r.id = i.receivable_id
        WHERE r.order_id = v_order_id
          AND r.organization_id = v_organization_id
          AND i.status <> 'paid'
        ORDER BY i.installment_number
    LOOP
        IF v_installment.remaining > 0 THEN
            PERFORM public.pay_receivable_installment(
                v_installment.id,
                v_account_id,
                v_installment.remaining
            );
        END IF;
    END LOOP;

    -- 4. Pedido concluído e pago
    UPDATE public.orders
    SET status = 'completed',
        payment_status = 'paid',
        updated_at = now()
    WHERE id = v_order_id
      AND organization_id = v_organization_id
    RETURNING * INTO v_order;

    RETURN jsonb_build_object(
        'order_id', v_order.id,
        'order_number', v_order.order_number,
        'total', v_order.total
    );
END;
$$;

REVOKE ALL ON FUNCTION public.create_pos_sale(jsonb, text, uuid, numeric, uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_pos_sale(jsonb, text, uuid, numeric, uuid, text) TO authenticated;

COMMIT;
