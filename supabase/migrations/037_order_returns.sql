-- ============================================================
-- 037_order_returns.sql
-- Devolução e troca de mercadoria (como no Bling, mais simples):
--   * a pessoa escolhe os itens e quantidades que voltaram;
--   * o estoque volta (movimento "Devolução" no histórico);
--   * se devolver o dinheiro, sai da conta padrão (e, se for em
--     dinheiro com o caixa do PDV aberto, sai da gaveta);
--   * na troca, não devolve dinheiro: o valor fica como crédito
--     para abater na venda nova (anotado na devolução).
-- Pedido com devolução não pode mais ser cancelado inteiro
-- (o cancelamento devolveria de novo estoque e dinheiro).
-- Requer a 036 (caixa do PDV).
-- ============================================================

BEGIN;

-- Movimento de estoque "Devolução".
ALTER TABLE public.stock_movements DROP CONSTRAINT IF EXISTS stock_movements_type_check;
ALTER TABLE public.stock_movements ADD CONSTRAINT stock_movements_type_check
    CHECK (type IN ('initial', 'sale', 'sale_cancel', 'purchase', 'adjustment', 'return'));

CREATE TABLE IF NOT EXISTS public.order_returns (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    reason text,
    -- none = troca (sem devolver dinheiro); os outros = dinheiro devolvido por esse meio.
    refund_method text NOT NULL CHECK (refund_method IN ('none', 'cash', 'pix', 'card', 'other', 'credit')),
    -- Valor das mercadorias devolvidas (já com o desconto proporcional do pedido).
    amount numeric(12,2) NOT NULL CHECK (amount >= 0)
);
CREATE INDEX IF NOT EXISTS idx_order_returns_order ON public.order_returns (order_id);

CREATE TABLE IF NOT EXISTS public.order_return_items (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    return_id uuid NOT NULL REFERENCES public.order_returns(id) ON DELETE CASCADE,
    order_item_id uuid NOT NULL REFERENCES public.order_items(id) ON DELETE CASCADE,
    product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
    quantity integer NOT NULL CHECK (quantity > 0),
    unit_price numeric(12,2) NOT NULL CHECK (unit_price >= 0)
);
CREATE INDEX IF NOT EXISTS idx_order_return_items_return ON public.order_return_items (return_id);
CREATE INDEX IF NOT EXISTS idx_order_return_items_item ON public.order_return_items (order_item_id);

ALTER TABLE public.order_returns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_return_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Members can view order returns" ON public.order_returns;
CREATE POLICY "Members can view order returns" ON public.order_returns
FOR SELECT TO authenticated USING (organization_id = public.get_user_organization_id());

DROP POLICY IF EXISTS "Members can view order return items" ON public.order_return_items;
CREATE POLICY "Members can view order return items" ON public.order_return_items
FOR SELECT TO authenticated USING (organization_id = public.get_user_organization_id());

REVOKE ALL ON public.order_returns, public.order_return_items FROM anon;
GRANT SELECT ON public.order_returns, public.order_return_items TO authenticated;

-- ------------------------------------------------------------
-- Registrar a devolução
-- p_items: [{ "order_item_id": uuid, "quantity": int }]
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.register_order_return(
    p_order_id uuid,
    p_items jsonb,
    p_refund_method text,
    p_reason text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_organization_id uuid := public.get_user_organization_id();
    v_order public.orders%rowtype;
    v_return_id uuid;
    v_entry jsonb;
    v_item public.order_items%rowtype;
    v_quantity integer;
    v_already integer;
    v_gross numeric(12,2) := 0;
    v_factor numeric;
    v_amount numeric(12,2);
    v_account_id uuid;
    v_session_id uuid;
BEGIN
    IF auth.uid() IS NULL OR v_organization_id IS NULL THEN
        RAISE EXCEPTION 'Entre no sistema para registrar a devolução.';
    END IF;
    IF NOT public.has_permission('orders', 'edit') THEN
        RAISE EXCEPTION 'Você não tem permissão para registrar devoluções.';
    END IF;
    IF coalesce(p_refund_method, '') NOT IN ('none', 'cash', 'pix', 'card', 'other', 'credit') THEN
        RAISE EXCEPTION 'Escolha se devolve o dinheiro ou se é troca.';
    END IF;
    IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
        RAISE EXCEPTION 'Escolha pelo menos um item para devolver.';
    END IF;

    SELECT * INTO v_order FROM public.orders
    WHERE id = p_order_id AND organization_id = v_organization_id
    FOR UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Pedido não encontrado.';
    END IF;
    IF v_order.status = 'cancelled' THEN
        RAISE EXCEPTION 'Este pedido está cancelado: o estoque e o dinheiro já voltaram.';
    END IF;
    IF p_refund_method <> 'none' AND v_order.payment_status <> 'paid' THEN
        RAISE EXCEPTION 'Este pedido ainda tem valor em aberto. Receba o pagamento antes de devolver dinheiro, ou registre como troca.';
    END IF;

    INSERT INTO public.order_returns (organization_id, order_id, created_by, reason, refund_method, amount)
    VALUES (v_organization_id, p_order_id, auth.uid(), nullif(trim(coalesce(p_reason, '')), ''), p_refund_method, 0)
    RETURNING id INTO v_return_id;

    FOR v_entry IN SELECT * FROM jsonb_array_elements(p_items) LOOP
        v_quantity := coalesce((v_entry->>'quantity')::integer, 0);
        CONTINUE WHEN v_quantity <= 0;

        SELECT * INTO v_item FROM public.order_items
        WHERE id = (v_entry->>'order_item_id')::uuid AND order_id = p_order_id;
        IF NOT FOUND THEN
            RAISE EXCEPTION 'Item não encontrado neste pedido.';
        END IF;

        SELECT coalesce(sum(ri.quantity), 0) INTO v_already
        FROM public.order_return_items ri WHERE ri.order_item_id = v_item.id;
        IF v_already + v_quantity > v_item.quantity THEN
            RAISE EXCEPTION '"%": foram vendidas %, já voltaram %. Dá para devolver no máximo %.',
                v_item.product_name, v_item.quantity, v_already, v_item.quantity - v_already;
        END IF;

        INSERT INTO public.order_return_items (organization_id, return_id, order_item_id, product_id, quantity, unit_price)
        VALUES (v_organization_id, v_return_id, v_item.id, v_item.product_id, v_quantity, v_item.unit_price);

        IF v_item.product_id IS NOT NULL THEN
            UPDATE public.products SET stock = stock + v_quantity, updated_at = now()
            WHERE id = v_item.product_id AND organization_id = v_organization_id;
            PERFORM public.record_stock_movement(
                v_item.product_id, 'return', v_quantity, p_order_id,
                'Devolução do pedido #' || v_order.order_number
            );
        END IF;

        v_gross := v_gross + round(v_quantity * v_item.unit_price, 2);
    END LOOP;

    IF v_gross = 0 THEN
        RAISE EXCEPTION 'Informe a quantidade de pelo menos um item.';
    END IF;

    -- Desconto do pedido vale proporcionalmente para o que voltou.
    v_factor := CASE WHEN v_order.subtotal > 0
        THEN greatest(v_order.subtotal - v_order.discount, 0) / v_order.subtotal ELSE 1 END;
    v_amount := round(v_gross * v_factor, 2);
    UPDATE public.order_returns SET amount = v_amount WHERE id = v_return_id;

    -- Vira crédito do cliente: o dinheiro fica na loja e abate as próximas compras
    -- (a tabela de crédito vem na migração 042).
    IF p_refund_method = 'credit' AND v_amount > 0 THEN
        INSERT INTO public.customer_credit_movements (organization_id, customer_id, amount, kind, description, order_id)
        VALUES (v_organization_id, v_order.customer_id, v_amount, 'return',
                'Devolução do pedido #' || v_order.order_number, p_order_id);
    END IF;

    IF p_refund_method NOT IN ('none', 'credit') AND v_amount > 0 THEN
        v_account_id := public.get_or_create_default_finance_account();

        INSERT INTO public.cash_movements (
            user_id, organization_id, financial_account_id, type, description, amount,
            movement_date, order_id, status, notes
        )
        VALUES (
            auth.uid(), v_organization_id, v_account_id, 'expense',
            'Devolução: pedido #' || v_order.order_number, v_amount, current_date, p_order_id,
            'completed', nullif(trim(coalesce(p_reason, '')), '')
        );

        UPDATE public.finance_accounts
        SET current_balance = current_balance - v_amount, updated_at = now()
        WHERE id = v_account_id;

        -- Dinheiro devolvido no balcão sai da gaveta do caixa aberto.
        IF p_refund_method = 'cash' THEN
            SELECT id INTO v_session_id FROM public.pos_sessions
            WHERE organization_id = v_organization_id AND opened_by = auth.uid() AND status = 'open';
            IF v_session_id IS NOT NULL THEN
                INSERT INTO public.pos_session_movements (organization_id, session_id, type, amount, reason, created_by)
                VALUES (v_organization_id, v_session_id, 'withdrawal', v_amount,
                        'Devolução do pedido #' || v_order.order_number, auth.uid());
            END IF;
        END IF;
    END IF;

    RETURN jsonb_build_object('return_id', v_return_id, 'amount', v_amount);
END;
$$;

REVOKE ALL ON FUNCTION public.register_order_return(uuid, jsonb, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.register_order_return(uuid, jsonb, text, text) TO authenticated;

-- ------------------------------------------------------------
-- Pedido com devolução não pode ser cancelado inteiro
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.block_cancel_with_returns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF NEW.status = 'cancelled' AND OLD.status <> 'cancelled'
       AND EXISTS (SELECT 1 FROM public.order_returns WHERE order_id = NEW.id) THEN
        RAISE EXCEPTION 'Este pedido já teve devolução. Para desfazer o resto, registre outra devolução com os itens que faltam.';
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS block_cancel_with_returns ON public.orders;
CREATE TRIGGER block_cancel_with_returns
BEFORE UPDATE OF status ON public.orders
FOR EACH ROW EXECUTE FUNCTION public.block_cancel_with_returns();

COMMIT;
