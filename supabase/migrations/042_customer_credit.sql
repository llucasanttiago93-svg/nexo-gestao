-- Crédito do cliente (saldo a favor) e recebimento do fiado de uma vez.
--
-- 1. customer_credit_movements: cada entrada (+) ou uso (-) do crédito. O saldo é a soma.
-- 2. receive_customer_payment: o cliente paga um valor; quita as parcelas em aberto da mais antiga
--    para a mais nova; o que sobrar vira crédito. Ex.: deve 50, paga 70 -> quita 50, fica 20 de crédito.
-- 3. use_customer_credit: usa o crédito para quitar parcelas em aberto (sem dinheiro novo no caixa).
-- 4. add_customer_credit: lança crédito à mão (ex.: saldo que vinha de outro sistema).
-- 5. PDV aceita "Crédito do cliente" como forma de pagamento.
-- 6. Cancelar venda paga com crédito devolve o crédito ao cliente (e o dinheiro, se teve).
--
-- Depende das migrações 036 e 037. Rode todas em ordem.

BEGIN;

-- ------------------------------------------------------------
-- 1. Movimentos de crédito
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.customer_credit_movements (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    customer_id uuid NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
    amount numeric(12, 2) NOT NULL CHECK (amount <> 0),
    kind text NOT NULL CHECK (kind IN ('overpayment', 'used', 'manual', 'return', 'cancel')),
    description text NOT NULL,
    order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
    receivable_installment_id uuid REFERENCES public.accounts_receivable_installments(id) ON DELETE SET NULL,
    created_by uuid DEFAULT auth.uid(),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_customer_credit_customer
    ON public.customer_credit_movements (organization_id, customer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_customer_credit_installment
    ON public.customer_credit_movements (receivable_installment_id);

ALTER TABLE public.customer_credit_movements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Members can view customer credit" ON public.customer_credit_movements;
CREATE POLICY "Members can view customer credit" ON public.customer_credit_movements
    FOR SELECT USING (organization_id = public.get_user_organization_id());

REVOKE ALL ON public.customer_credit_movements FROM anon;
GRANT SELECT ON public.customer_credit_movements TO authenticated;

-- Saldo de crédito de um cliente (nunca lê de outra empresa).
CREATE OR REPLACE FUNCTION public.customer_credit_balance(p_customer_id uuid)
RETURNS numeric
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT coalesce(sum(amount), 0)::numeric(12, 2)
    FROM public.customer_credit_movements
    WHERE customer_id = p_customer_id
      AND organization_id = public.get_user_organization_id();
$$;

-- ------------------------------------------------------------
-- Recalcula a situação da conta a receber e o "pago" do pedido
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.refresh_receivable_status(p_receivable_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_open integer;
    v_paid numeric;
    v_status text;
    v_order_id uuid;
BEGIN
    SELECT count(*) FILTER (WHERE status IN ('open', 'partially_paid', 'overdue')),
           coalesce(sum(paid_amount) FILTER (WHERE status NOT IN ('cancelled', 'refunded')), 0)
    INTO v_open, v_paid
    FROM public.accounts_receivable_installments
    WHERE receivable_id = p_receivable_id;

    v_status := CASE WHEN v_open = 0 THEN 'paid' WHEN v_paid > 0 THEN 'partially_paid' ELSE 'open' END;

    UPDATE public.accounts_receivable
    SET status = v_status, updated_at = now()
    WHERE id = p_receivable_id AND status NOT IN ('cancelled', 'refunded')
    RETURNING order_id INTO v_order_id;

    IF v_order_id IS NOT NULL THEN
        UPDATE public.orders
        SET payment_status = CASE v_status WHEN 'paid' THEN 'paid' WHEN 'partially_paid' THEN 'partially_paid' ELSE 'pending' END,
            updated_at = now()
        WHERE id = v_order_id AND status <> 'cancelled';
    END IF;
END;
$$;

-- Quita (parte de) uma parcela com crédito: sem dinheiro novo no caixa.
CREATE OR REPLACE FUNCTION public.apply_credit_to_installment(
    p_installment_id uuid,
    p_customer_id uuid,
    p_amount numeric
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_installment public.accounts_receivable_installments%rowtype;
    v_receivable public.accounts_receivable%rowtype;
    v_new_paid numeric(12, 2);
BEGIN
    SELECT * INTO v_installment FROM public.accounts_receivable_installments WHERE id = p_installment_id FOR UPDATE;
    SELECT * INTO v_receivable FROM public.accounts_receivable WHERE id = v_installment.receivable_id;

    v_new_paid := round(v_installment.paid_amount + p_amount, 2);

    UPDATE public.accounts_receivable_installments
    SET paid_amount = v_new_paid,
        status = CASE WHEN v_new_paid >= amount THEN 'paid' ELSE 'partially_paid' END,
        paid_at = CASE WHEN v_new_paid >= amount THEN coalesce(paid_at, now()) ELSE paid_at END,
        payment_method = coalesce(payment_method, 'customer_credit'),
        updated_at = now()
    WHERE id = p_installment_id;

    INSERT INTO public.customer_credit_movements (
        organization_id, customer_id, amount, kind, description, order_id, receivable_installment_id
    )
    VALUES (
        v_receivable.organization_id, p_customer_id, -p_amount, 'used',
        'Usado em: ' || v_receivable.description, v_receivable.order_id, p_installment_id
    );

    PERFORM public.refresh_receivable_status(v_receivable.id);
END;
$$;

-- ------------------------------------------------------------
-- 2. Receber do cliente (quita da parcela mais antiga; sobra vira crédito)
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.receive_customer_payment(
    p_customer_id uuid,
    p_amount numeric,
    p_financial_account_id uuid,
    p_payment_method text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_organization_id uuid := public.get_user_organization_id();
    v_customer public.customers%rowtype;
    v_left numeric(12, 2) := round(coalesce(p_amount, 0), 2);
    v_part numeric(12, 2);
    v_applied numeric(12, 2) := 0;
    v_count integer := 0;
    v_installment record;
BEGIN
    IF auth.uid() IS NULL OR v_organization_id IS NULL THEN
        RAISE EXCEPTION 'Entre novamente no sistema para continuar.';
    END IF;
    IF NOT public.has_permission('finance', 'pay') THEN
        RAISE EXCEPTION 'Você não tem permissão para receber pagamentos.';
    END IF;
    IF v_left <= 0 THEN
        RAISE EXCEPTION 'Digite o valor que o cliente pagou.';
    END IF;

    SELECT * INTO v_customer FROM public.customers
    WHERE id = p_customer_id AND organization_id = v_organization_id
    FOR UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Cliente não encontrado.';
    END IF;

    PERFORM 1 FROM public.finance_accounts
    WHERE id = p_financial_account_id AND organization_id = v_organization_id AND is_active;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Escolha em qual conta o dinheiro entrou.';
    END IF;

    FOR v_installment IN
        SELECT i.id, round(i.amount - i.paid_amount, 2) AS remaining
        FROM public.accounts_receivable_installments i
        JOIN public.accounts_receivable r ON r.id = i.receivable_id
        WHERE r.customer_id = p_customer_id
          AND r.organization_id = v_organization_id
          AND i.status IN ('open', 'partially_paid', 'overdue')
          AND i.amount > i.paid_amount
        ORDER BY i.due_date, r.created_at, i.installment_number
    LOOP
        EXIT WHEN v_left <= 0;
        v_part := least(v_installment.remaining, v_left);

        IF p_payment_method IS NOT NULL THEN
            UPDATE public.accounts_receivable_installments SET payment_method = p_payment_method WHERE id = v_installment.id;
        END IF;

        PERFORM public.pay_receivable_installment(v_installment.id, p_financial_account_id, v_part);
        v_left := v_left - v_part;
        v_applied := v_applied + v_part;
        v_count := v_count + 1;
    END LOOP;

    -- Pagou a mais: o dinheiro entrou e fica como crédito do cliente.
    IF v_left > 0 THEN
        INSERT INTO public.cash_movements (
            user_id, organization_id, financial_account_id, type, description, amount, movement_date, status, notes
        )
        VALUES (
            auth.uid(), v_organization_id, p_financial_account_id, 'income',
            left('Crédito do cliente: ' || v_customer.name, 200), v_left, current_date, 'completed',
            'Pagou a mais; fica de crédito para as próximas compras.'
        );

        UPDATE public.finance_accounts
        SET current_balance = round(current_balance + v_left, 2), updated_at = now()
        WHERE id = p_financial_account_id;

        INSERT INTO public.customer_credit_movements (organization_id, customer_id, amount, kind, description)
        VALUES (v_organization_id, p_customer_id, v_left, 'overpayment', 'Pagou a mais');
    END IF;

    RETURN jsonb_build_object(
        'applied', v_applied,
        'installments', v_count,
        'credit_added', v_left,
        'credit_balance', public.customer_credit_balance(p_customer_id)
    );
END;
$$;

-- ------------------------------------------------------------
-- 3. Usar o crédito para quitar o que o cliente deve
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.use_customer_credit(
    p_customer_id uuid,
    p_receivable_id uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_organization_id uuid := public.get_user_organization_id();
    v_left numeric(12, 2);
    v_part numeric(12, 2);
    v_used numeric(12, 2) := 0;
    v_installment record;
BEGIN
    IF auth.uid() IS NULL OR v_organization_id IS NULL THEN
        RAISE EXCEPTION 'Entre novamente no sistema para continuar.';
    END IF;
    IF NOT public.has_permission('finance', 'pay') THEN
        RAISE EXCEPTION 'Você não tem permissão para receber pagamentos.';
    END IF;

    PERFORM 1 FROM public.customers WHERE id = p_customer_id AND organization_id = v_organization_id FOR UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Cliente não encontrado.';
    END IF;

    v_left := public.customer_credit_balance(p_customer_id);
    IF v_left <= 0 THEN
        RAISE EXCEPTION 'Este cliente não tem crédito para usar.';
    END IF;

    FOR v_installment IN
        SELECT i.id, round(i.amount - i.paid_amount, 2) AS remaining
        FROM public.accounts_receivable_installments i
        JOIN public.accounts_receivable r ON r.id = i.receivable_id
        WHERE r.customer_id = p_customer_id
          AND r.organization_id = v_organization_id
          AND (p_receivable_id IS NULL OR r.id = p_receivable_id)
          AND i.status IN ('open', 'partially_paid', 'overdue')
          AND i.amount > i.paid_amount
        ORDER BY i.due_date, r.created_at, i.installment_number
    LOOP
        EXIT WHEN v_left <= 0;
        v_part := least(v_installment.remaining, v_left);
        PERFORM public.apply_credit_to_installment(v_installment.id, p_customer_id, v_part);
        v_left := v_left - v_part;
        v_used := v_used + v_part;
    END LOOP;

    IF v_used = 0 THEN
        RAISE EXCEPTION 'Este cliente não tem nada em aberto para abater.';
    END IF;

    RETURN jsonb_build_object('used', v_used, 'credit_balance', v_left);
END;
$$;

-- ------------------------------------------------------------
-- 4. Lançar crédito à mão (ex.: saldo trazido de outro sistema) ou tirar crédito
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.add_customer_credit(
    p_customer_id uuid,
    p_amount numeric,
    p_description text
)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_organization_id uuid := public.get_user_organization_id();
BEGIN
    IF auth.uid() IS NULL OR v_organization_id IS NULL THEN
        RAISE EXCEPTION 'Entre novamente no sistema para continuar.';
    END IF;
    IF NOT public.has_permission('finance', 'create') THEN
        RAISE EXCEPTION 'Você não tem permissão para lançar crédito.';
    END IF;
    IF coalesce(p_amount, 0) = 0 THEN
        RAISE EXCEPTION 'Digite o valor do crédito.';
    END IF;
    IF nullif(trim(coalesce(p_description, '')), '') IS NULL THEN
        RAISE EXCEPTION 'Escreva o motivo (ex.: saldo do sistema antigo).';
    END IF;

    PERFORM 1 FROM public.customers WHERE id = p_customer_id AND organization_id = v_organization_id FOR UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Cliente não encontrado.';
    END IF;

    IF p_amount < 0 AND public.customer_credit_balance(p_customer_id) + p_amount < 0 THEN
        RAISE EXCEPTION 'O cliente não tem esse crédito todo para tirar.';
    END IF;

    INSERT INTO public.customer_credit_movements (organization_id, customer_id, amount, kind, description)
    VALUES (v_organization_id, p_customer_id, round(p_amount, 2), 'manual', left(trim(p_description), 200));

    RETURN public.customer_credit_balance(p_customer_id);
END;
$$;

-- ------------------------------------------------------------
-- 5. PDV: "Crédito do cliente" como forma de pagamento
-- ------------------------------------------------------------
ALTER TABLE public.order_payments DROP CONSTRAINT IF EXISTS order_payments_method_check;
ALTER TABLE public.order_payments ADD CONSTRAINT order_payments_method_check
    CHECK (method IN ('cash', 'pix', 'debit_card', 'credit_card', 'other', 'on_account', 'customer_credit'));

CREATE OR REPLACE FUNCTION public.finish_pos_sale(
    p_session_id uuid,
    p_items jsonb,
    p_payments jsonb,
    p_customer_id uuid DEFAULT NULL,
    p_discount numeric DEFAULT 0,
    p_notes text DEFAULT NULL,
    p_due_date date DEFAULT NULL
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

    v_order_id := public.create_order_with_items(v_customer_id, p_items, p_discount, 0, v_method, p_notes);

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
    SET status = 'completed',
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

-- ------------------------------------------------------------
-- 6. Cancelar venda: devolve o dinheiro E o crédito que foi usado
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.finance_on_order_status()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_cancelling boolean := NEW.status = 'cancelled' AND OLD.status <> 'cancelled';
    v_reactivating boolean := OLD.status = 'cancelled' AND NEW.status <> 'cancelled';
    v_user_id uuid := coalesce(auth.uid(), NEW.user_id);
    v_refunded boolean := false;
    v_installment record;
    v_credit_used numeric(12, 2);
    v_cash_paid numeric(12, 2);
BEGIN
    IF v_cancelling THEN
        FOR v_installment IN
            SELECT i.id, i.paid_amount, i.financial_account_id, r.description, r.customer_id
            FROM public.accounts_receivable_installments i
            JOIN public.accounts_receivable r ON r.id = i.receivable_id
            WHERE r.order_id = NEW.id
              AND r.organization_id = NEW.organization_id
              AND i.status NOT IN ('cancelled', 'refunded')
            FOR UPDATE OF i
        LOOP
            SELECT coalesce(-sum(amount), 0) INTO v_credit_used
            FROM public.customer_credit_movements
            WHERE receivable_installment_id = v_installment.id;

            v_cash_paid := greatest(coalesce(v_installment.paid_amount, 0) - v_credit_used, 0);

            IF v_credit_used > 0 THEN
                -- O crédito usado volta para o cliente.
                INSERT INTO public.customer_credit_movements (
                    organization_id, customer_id, amount, kind, description, order_id, receivable_installment_id
                )
                VALUES (
                    NEW.organization_id, v_installment.customer_id, v_credit_used, 'cancel',
                    'Venda #' || NEW.order_number || ' cancelada', NEW.id, v_installment.id
                );
            END IF;

            IF v_cash_paid > 0 AND v_installment.financial_account_id IS NOT NULL THEN
                -- Devolve o dinheiro que tinha entrado: saída na mesma conta.
                INSERT INTO public.cash_movements (
                    user_id, organization_id, financial_account_id, type, description, amount,
                    movement_date, order_id, receivable_installment_id, status, notes
                )
                VALUES (
                    v_user_id, NEW.organization_id, v_installment.financial_account_id, 'expense',
                    left('Estorno: ' || coalesce(v_installment.description, 'venda #' || NEW.order_number), 200),
                    v_cash_paid, current_date, NEW.id, v_installment.id, 'completed', 'Venda cancelada'
                );

                UPDATE public.finance_accounts
                SET current_balance = current_balance - v_cash_paid,
                    updated_at = now()
                WHERE id = v_installment.financial_account_id;
            END IF;

            IF coalesce(v_installment.paid_amount, 0) > 0 THEN
                UPDATE public.accounts_receivable_installments
                SET status = 'refunded', updated_at = now()
                WHERE id = v_installment.id;
                v_refunded := true;
            ELSE
                UPDATE public.accounts_receivable_installments
                SET status = 'cancelled', updated_at = now()
                WHERE id = v_installment.id;
            END IF;
        END LOOP;

        UPDATE public.accounts_receivable
        SET status = CASE WHEN v_refunded THEN 'refunded' ELSE 'cancelled' END,
            updated_at = now()
        WHERE order_id = NEW.id
          AND organization_id = NEW.organization_id
          AND status NOT IN ('cancelled', 'refunded');

        IF v_refunded THEN
            UPDATE public.orders SET payment_status = 'refunded' WHERE id = NEW.id;
        END IF;

    ELSIF v_reactivating THEN
        -- Pedido volta a valer: a cobrança reabre do zero (dinheiro e crédito já voltaram).
        UPDATE public.accounts_receivable_installments i
        SET status = 'open', paid_amount = 0, paid_at = NULL, updated_at = now()
        FROM public.accounts_receivable r
        WHERE r.id = i.receivable_id
          AND r.order_id = NEW.id
          AND r.organization_id = NEW.organization_id
          AND i.status IN ('cancelled', 'refunded');

        UPDATE public.accounts_receivable
        SET status = 'open', updated_at = now()
        WHERE order_id = NEW.id
          AND organization_id = NEW.organization_id
          AND status IN ('cancelled', 'refunded');

        UPDATE public.orders SET payment_status = 'pending' WHERE id = NEW.id;
    END IF;

    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.refresh_receivable_status(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.apply_credit_to_installment(uuid, uuid, numeric) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.customer_credit_balance(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.receive_customer_payment(uuid, numeric, uuid, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.use_customer_credit(uuid, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.add_customer_credit(uuid, numeric, text) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.customer_credit_balance(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.receive_customer_payment(uuid, numeric, uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.use_customer_credit(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.add_customer_credit(uuid, numeric, text) TO authenticated;

COMMIT;
