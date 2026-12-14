-- ============================================================
-- 036_pos_cash_register.sql
-- Frente de caixa completa (como no Bling, mais simples de usar):
--   1. Estorno automático ao cancelar uma venda:
--      antes, cancelar devolvia só o estoque; o dinheiro recebido
--      continuava no saldo e a conta a receber continuava aberta.
--   2. Caixa do PDV: abrir (com troco inicial), sangria (retirada),
--      suprimento (reforço) e fechar com conferência do dinheiro.
--   3. Pagamento dividido: uma venda pode ter várias formas
--      (ex.: parte em dinheiro, parte no cartão).
--   4. Fiado (on_account): a parte "pagar depois" fica em aberto na
--      conta a receber do cliente, com vencimento escolhido.
-- ============================================================

BEGIN;

-- ------------------------------------------------------------
-- 1. Cancelar venda estorna o financeiro; reativar reabre a cobrança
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
BEGIN
    IF v_cancelling THEN
        FOR v_installment IN
            SELECT i.id, i.paid_amount, i.financial_account_id, r.description
            FROM public.accounts_receivable_installments i
            JOIN public.accounts_receivable r ON r.id = i.receivable_id
            WHERE r.order_id = NEW.id
              AND r.organization_id = NEW.organization_id
              AND i.status NOT IN ('cancelled', 'refunded')
            FOR UPDATE OF i
        LOOP
            IF coalesce(v_installment.paid_amount, 0) > 0 AND v_installment.financial_account_id IS NOT NULL THEN
                -- Devolve o que já tinha entrado: saída na mesma conta.
                INSERT INTO public.cash_movements (
                    user_id, organization_id, financial_account_id, type, description, amount,
                    movement_date, order_id, receivable_installment_id, status, notes
                )
                VALUES (
                    v_user_id, NEW.organization_id, v_installment.financial_account_id, 'expense',
                    left('Estorno: ' || coalesce(v_installment.description, 'venda #' || NEW.order_number), 200),
                    v_installment.paid_amount, current_date, NEW.id, v_installment.id, 'completed', 'Venda cancelada'
                );

                UPDATE public.finance_accounts
                SET current_balance = current_balance - v_installment.paid_amount,
                    updated_at = now()
                WHERE id = v_installment.financial_account_id;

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
        -- Pedido volta a valer: a cobrança reabre do zero (o dinheiro foi estornado).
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

DROP TRIGGER IF EXISTS finance_on_order_status ON public.orders;
CREATE TRIGGER finance_on_order_status
AFTER UPDATE OF status ON public.orders
FOR EACH ROW EXECUTE FUNCTION public.finance_on_order_status();

-- ------------------------------------------------------------
-- 2. Caixa do PDV
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.pos_sessions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    opened_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    opened_at timestamptz NOT NULL DEFAULT now(),
    -- Troco que estava na gaveta ao abrir.
    opening_amount numeric(12,2) NOT NULL DEFAULT 0 CHECK (opening_amount >= 0),
    status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
    closed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    closed_at timestamptz,
    -- Dinheiro que o sistema esperava na gaveta e o que a pessoa contou.
    expected_cash numeric(12,2),
    counted_cash numeric(12,2) CHECK (counted_cash IS NULL OR counted_cash >= 0),
    notes text,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Cada pessoa tem no máximo um caixa aberto.
CREATE UNIQUE INDEX IF NOT EXISTS pos_sessions_one_open_per_user
    ON public.pos_sessions (organization_id, opened_by)
    WHERE status = 'open';
CREATE INDEX IF NOT EXISTS idx_pos_sessions_org_opened ON public.pos_sessions (organization_id, opened_at DESC);

-- Sangria (retirada) e suprimento (reforço de troco).
CREATE TABLE IF NOT EXISTS public.pos_session_movements (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    session_id uuid NOT NULL REFERENCES public.pos_sessions(id) ON DELETE CASCADE,
    type text NOT NULL CHECK (type IN ('withdrawal', 'supply')),
    amount numeric(12,2) NOT NULL CHECK (amount > 0),
    reason text,
    created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_pos_session_movements_session ON public.pos_session_movements (session_id);

-- Formas de pagamento de cada venda (uma venda pode ter várias).
CREATE TABLE IF NOT EXISTS public.order_payments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    method text NOT NULL CHECK (method IN ('cash', 'pix', 'debit_card', 'credit_card', 'other', 'on_account')),
    amount numeric(12,2) NOT NULL CHECK (amount > 0),
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_order_payments_order ON public.order_payments (order_id);

ALTER TABLE public.orders
    ADD COLUMN IF NOT EXISTS pos_session_id uuid REFERENCES public.pos_sessions(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_orders_pos_session ON public.orders (pos_session_id) WHERE pos_session_id IS NOT NULL;

-- Leitura pela empresa; gravação só pelas funções abaixo.
ALTER TABLE public.pos_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pos_session_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_payments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Members can view pos sessions" ON public.pos_sessions;
CREATE POLICY "Members can view pos sessions" ON public.pos_sessions
FOR SELECT TO authenticated USING (organization_id = public.get_user_organization_id());

DROP POLICY IF EXISTS "Members can view pos session movements" ON public.pos_session_movements;
CREATE POLICY "Members can view pos session movements" ON public.pos_session_movements
FOR SELECT TO authenticated USING (organization_id = public.get_user_organization_id());

DROP POLICY IF EXISTS "Members can view order payments" ON public.order_payments;
CREATE POLICY "Members can view order payments" ON public.order_payments
FOR SELECT TO authenticated USING (organization_id = public.get_user_organization_id());

REVOKE ALL ON public.pos_sessions, public.pos_session_movements, public.order_payments FROM anon;
GRANT SELECT ON public.pos_sessions, public.pos_session_movements, public.order_payments TO authenticated;

-- Caixa aberto desta pessoa (ou erro claro).
CREATE OR REPLACE FUNCTION public.require_open_pos_session(p_session_id uuid)
RETURNS public.pos_sessions
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_session public.pos_sessions%rowtype;
BEGIN
    SELECT * INTO v_session
    FROM public.pos_sessions
    WHERE id = p_session_id
      AND organization_id = public.get_user_organization_id()
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Caixa não encontrado. Abra o caixa de novo.';
    END IF;
    IF v_session.status <> 'open' THEN
        RAISE EXCEPTION 'Este caixa já foi fechado. Abra um novo caixa para continuar vendendo.';
    END IF;
    IF v_session.opened_by IS DISTINCT FROM auth.uid() THEN
        RAISE EXCEPTION 'Este caixa foi aberto por outra pessoa. Abra o seu caixa.';
    END IF;

    RETURN v_session;
END;
$$;

CREATE OR REPLACE FUNCTION public.open_pos_session(p_opening_amount numeric DEFAULT 0, p_notes text DEFAULT NULL)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_organization_id uuid := public.get_user_organization_id();
    v_id uuid;
BEGIN
    IF auth.uid() IS NULL OR v_organization_id IS NULL THEN
        RAISE EXCEPTION 'Entre no sistema para abrir o caixa.';
    END IF;
    IF NOT public.has_permission('orders', 'create') THEN
        RAISE EXCEPTION 'Você não tem permissão para usar o caixa.';
    END IF;
    IF coalesce(p_opening_amount, 0) < 0 THEN
        RAISE EXCEPTION 'O troco inicial não pode ser negativo.';
    END IF;

    SELECT id INTO v_id
    FROM public.pos_sessions
    WHERE organization_id = v_organization_id AND opened_by = auth.uid() AND status = 'open';
    IF v_id IS NOT NULL THEN
        RETURN v_id; -- já estava aberto: continua o mesmo caixa
    END IF;

    INSERT INTO public.pos_sessions (organization_id, opened_by, opening_amount, notes)
    VALUES (v_organization_id, auth.uid(), round(coalesce(p_opening_amount, 0), 2), nullif(trim(coalesce(p_notes, '')), ''))
    RETURNING id INTO v_id;

    RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.record_pos_session_movement(
    p_session_id uuid,
    p_type text,
    p_amount numeric,
    p_reason text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_session public.pos_sessions%rowtype := public.require_open_pos_session(p_session_id);
    v_id uuid;
BEGIN
    IF p_type NOT IN ('withdrawal', 'supply') THEN
        RAISE EXCEPTION 'Escolha se é retirada ou reforço de troco.';
    END IF;
    IF p_amount IS NULL OR p_amount <= 0 THEN
        RAISE EXCEPTION 'Informe um valor maior que zero.';
    END IF;

    INSERT INTO public.pos_session_movements (organization_id, session_id, type, amount, reason, created_by)
    VALUES (v_session.organization_id, v_session.id, p_type, round(p_amount, 2), nullif(trim(coalesce(p_reason, '')), ''), auth.uid())
    RETURNING id INTO v_id;

    RETURN v_id;
END;
$$;

-- Dinheiro que deveria estar na gaveta: troco inicial + vendas em dinheiro + reforços - retiradas.
CREATE OR REPLACE FUNCTION public.pos_session_expected_cash(p_session_id uuid)
RETURNS numeric
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT round(
        s.opening_amount
        + coalesce((
            SELECT sum(p.amount)
            FROM public.order_payments p
            JOIN public.orders o ON o.id = p.order_id
            WHERE o.pos_session_id = s.id AND o.status <> 'cancelled' AND p.method = 'cash'
        ), 0)
        + coalesce((SELECT sum(amount) FROM public.pos_session_movements WHERE session_id = s.id AND type = 'supply'), 0)
        - coalesce((SELECT sum(amount) FROM public.pos_session_movements WHERE session_id = s.id AND type = 'withdrawal'), 0),
        2)
    FROM public.pos_sessions s
    WHERE s.id = p_session_id
      AND s.organization_id = public.get_user_organization_id();
$$;

CREATE OR REPLACE FUNCTION public.close_pos_session(p_session_id uuid, p_counted_cash numeric, p_notes text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_session public.pos_sessions%rowtype := public.require_open_pos_session(p_session_id);
    v_expected numeric(12,2) := public.pos_session_expected_cash(p_session_id);
BEGIN
    IF p_counted_cash IS NULL OR p_counted_cash < 0 THEN
        RAISE EXCEPTION 'Informe quanto dinheiro tem na gaveta (pode ser 0).';
    END IF;

    UPDATE public.pos_sessions
    SET status = 'closed',
        closed_at = now(),
        closed_by = auth.uid(),
        expected_cash = v_expected,
        counted_cash = round(p_counted_cash, 2),
        notes = coalesce(nullif(trim(coalesce(p_notes, '')), ''), notes)
    WHERE id = v_session.id;

    RETURN jsonb_build_object(
        'expected_cash', v_expected,
        'counted_cash', round(p_counted_cash, 2),
        'difference', round(p_counted_cash - v_expected, 2)
    );
END;
$$;

-- ------------------------------------------------------------
-- 3. Venda do PDV com caixa e pagamento dividido
-- ------------------------------------------------------------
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
    v_to_receive numeric(12,2);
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
        IF coalesce(v_payment->>'method', '') NOT IN ('cash', 'pix', 'debit_card', 'credit_card', 'other', 'on_account') THEN
            RAISE EXCEPTION 'Forma de pagamento inválida.';
        END IF;
        IF coalesce((v_payment->>'amount')::numeric, 0) <= 0 THEN
            RAISE EXCEPTION 'Cada forma de pagamento precisa de um valor maior que zero.';
        END IF;
        v_paid := v_paid + round((v_payment->>'amount')::numeric, 2);
        IF v_payment->>'method' = 'on_account' THEN
            v_on_account := v_on_account + round((v_payment->>'amount')::numeric, 2);
        END IF;
    END LOOP;

    -- Fiado precisa saber de quem cobrar.
    IF v_on_account > 0 AND p_customer_id IS NULL THEN
        RAISE EXCEPTION 'Para vender fiado, escolha o cliente.';
    END IF;
    IF v_on_account > 0 AND p_due_date IS NOT NULL AND p_due_date < current_date THEN
        RAISE EXCEPTION 'O vencimento do fiado não pode ser uma data que já passou.';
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

    -- Recebimento: o que foi pago agora entra na conta padrão; o fiado fica em aberto.
    v_account_id := public.get_or_create_default_finance_account();
    v_to_receive := v_paid - v_on_account;

    FOR v_installment IN
        SELECT i.id, i.amount - coalesce(i.paid_amount, 0) AS remaining
        FROM public.accounts_receivable_installments i
        JOIN public.accounts_receivable r ON r.id = i.receivable_id
        WHERE r.order_id = v_order_id
          AND r.organization_id = v_organization_id
          AND i.status <> 'paid'
        ORDER BY i.installment_number
    LOOP
        IF v_to_receive > 0 AND v_installment.remaining > 0 THEN
            PERFORM public.pay_receivable_installment(
                v_installment.id, v_account_id, least(v_installment.remaining, v_to_receive)
            );
            v_to_receive := v_to_receive - least(v_installment.remaining, v_to_receive);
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

REVOKE ALL ON FUNCTION public.require_open_pos_session(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.open_pos_session(numeric, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.record_pos_session_movement(uuid, text, numeric, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.pos_session_expected_cash(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.close_pos_session(uuid, numeric, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.finish_pos_sale(uuid, jsonb, jsonb, uuid, numeric, text, date) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.open_pos_session(numeric, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.record_pos_session_movement(uuid, text, numeric, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.pos_session_expected_cash(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.close_pos_session(uuid, numeric, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.finish_pos_sale(uuid, jsonb, jsonb, uuid, numeric, text, date) TO authenticated;

COMMIT;
