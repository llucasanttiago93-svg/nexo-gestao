-- ============================================================
-- 056_open_orders.sql
-- Nexo Gestão
--
-- Pedido em aberto que se muda à vontade (pedidos do WhatsApp):
--
--   * save_open_order: cria o pedido em aberto (sem receber) ou grava
--     de novo um pedido em aberto com outros produtos, cliente, frete,
--     desconto, observação, canal e forma de pagamento combinada. O estoque sai na hora (igual ao
--     Novo pedido); ao mudar, os produtos antigos voltam ao estoque e
--     os novos saem. A conta a receber acompanha o novo total.
--   * finish_pos_sale ganha p_order_id: o PDV finaliza (recebe) um
--     pedido em aberto que foi reaberto, em vez de criar outro.
--     Ganha também p_sales_channel (onde foi a venda).
--
-- Só dá para mudar pedido "Em aberto" ou "Confirmado" que ainda não
-- recebeu nada, não tem nota fiscal emitida, etiqueta ativa nem devolução.
--
-- Rode depois da 055.
-- ============================================================

BEGIN;

-- ------------------------------------------------------------
-- 1. Cliente "Consumidor final" da empresa (cria se não existir)
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.default_sale_customer(p_organization_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_customer_id uuid;
BEGIN
    SELECT id INTO v_customer_id
    FROM public.customers
    WHERE organization_id = p_organization_id AND name = 'Consumidor final'
    ORDER BY created_at
    LIMIT 1;

    IF v_customer_id IS NULL THEN
        INSERT INTO public.customers (user_id, organization_id, name, notes)
        VALUES (auth.uid(), p_organization_id, 'Consumidor final', 'Criado automaticamente pelo PDV.')
        RETURNING id INTO v_customer_id;
    END IF;

    RETURN v_customer_id;
END;
$$;

REVOKE ALL ON FUNCTION public.default_sale_customer(uuid) FROM PUBLIC, anon, authenticated;

-- ------------------------------------------------------------
-- 2. Conta a receber do pedido acompanha o novo total
--    (as parcelas são repartidas de novo, mantendo vencimentos)
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.sync_open_order_receivable(p_order_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_order public.orders%rowtype;
    v_receivable_id uuid;
    v_count integer;
    v_base numeric(12,2);
BEGIN
    SELECT * INTO v_order FROM public.orders WHERE id = p_order_id;

    SELECT id INTO v_receivable_id
    FROM public.accounts_receivable
    WHERE order_id = p_order_id AND organization_id = v_order.organization_id
    LIMIT 1;

    IF v_receivable_id IS NULL THEN
        INSERT INTO public.accounts_receivable (
            user_id, organization_id, customer_id, order_id, description, category_id, total_amount, status
        )
        VALUES (
            auth.uid(), v_order.organization_id, v_order.customer_id, v_order.id,
            'Pedido #' || v_order.order_number,
            (SELECT id FROM public.finance_categories
             WHERE organization_id = v_order.organization_id AND name = 'Vendas' AND is_active = true LIMIT 1),
            v_order.total, 'open'
        )
        RETURNING id INTO v_receivable_id;

        INSERT INTO public.accounts_receivable_installments (
            receivable_id, organization_id, installment_number, due_date, amount, paid_amount, status
        )
        VALUES (v_receivable_id, v_order.organization_id, 1, current_date, v_order.total, 0, 'open');
        RETURN;
    END IF;

    UPDATE public.accounts_receivable
    SET total_amount = v_order.total, customer_id = v_order.customer_id, updated_at = now()
    WHERE id = v_receivable_id;

    SELECT count(*) INTO v_count FROM public.accounts_receivable_installments WHERE receivable_id = v_receivable_id;
    IF v_count = 0 THEN
        INSERT INTO public.accounts_receivable_installments (
            receivable_id, organization_id, installment_number, due_date, amount, paid_amount, status
        )
        VALUES (v_receivable_id, v_order.organization_id, 1, current_date, v_order.total, 0, 'open');
        RETURN;
    END IF;

    v_base := trunc(v_order.total / v_count, 2);
    UPDATE public.accounts_receivable_installments i
    SET amount = CASE WHEN n.line_number = v_count THEN v_order.total - v_base * (v_count - 1) ELSE v_base END,
        updated_at = now()
    FROM (
        SELECT id, row_number() OVER (ORDER BY installment_number, due_date) AS line_number
        FROM public.accounts_receivable_installments
        WHERE receivable_id = v_receivable_id
    ) n
    WHERE i.id = n.id;
END;
$$;

REVOKE ALL ON FUNCTION public.sync_open_order_receivable(uuid) FROM PUBLIC, anon, authenticated;

-- ------------------------------------------------------------
-- 3. Grava de novo um pedido em aberto (troca itens e valores)
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.update_open_order(
    p_order_id uuid,
    p_customer_id uuid,
    p_items jsonb,
    p_discount numeric DEFAULT 0,
    p_shipping numeric DEFAULT 0,
    p_notes text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_organization_id uuid := public.get_user_organization_id();
    v_order public.orders%rowtype;
    v_item record;
    v_product record;
    v_quantity integer;
    v_subtotal numeric(12,2) := 0;
    v_discount numeric(12,2) := greatest(coalesce(p_discount, 0), 0);
    v_shipping numeric(12,2) := coalesce(p_shipping, 0);
BEGIN
    IF auth.uid() IS NULL OR v_organization_id IS NULL THEN
        RAISE EXCEPTION 'Entre novamente no sistema para continuar.';
    END IF;
    IF NOT public.has_permission('orders', 'edit') THEN
        RAISE EXCEPTION 'Você não tem permissão para mudar pedidos.';
    END IF;

    SELECT * INTO v_order FROM public.orders
    WHERE id = p_order_id AND organization_id = v_organization_id
    FOR UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Pedido não encontrado.';
    END IF;

    IF v_order.status NOT IN ('pending', 'confirmed') THEN
        RAISE EXCEPTION 'Só dá para mudar pedido em aberto. Este pedido já foi enviado, concluído ou cancelado.';
    END IF;
    IF EXISTS (SELECT 1 FROM public.order_payments WHERE order_id = p_order_id)
       OR EXISTS (
           SELECT 1 FROM public.accounts_receivable_installments i
           JOIN public.accounts_receivable r ON r.id = i.receivable_id
           WHERE r.order_id = p_order_id AND i.paid_amount > 0
       ) THEN
        RAISE EXCEPTION 'Este pedido já recebeu pagamento: não dá para mudar produtos e valores.';
    END IF;
    IF EXISTS (SELECT 1 FROM public.fiscal_documents WHERE order_id = p_order_id AND status IN ('processing', 'authorized')) THEN
        RAISE EXCEPTION 'Este pedido já tem nota fiscal emitida: não dá para mudar produtos e valores.';
    END IF;
    IF EXISTS (SELECT 1 FROM public.order_shipments WHERE order_id = p_order_id AND status = 'active') THEN
        RAISE EXCEPTION 'Este pedido já tem etiqueta de envio. Cancele a etiqueta antes de mudar o pedido.';
    END IF;
    IF EXISTS (SELECT 1 FROM public.order_returns WHERE order_id = p_order_id) THEN
        RAISE EXCEPTION 'Este pedido tem devolução registrada: não dá para mudar produtos e valores.';
    END IF;

    IF v_shipping < 0 THEN
        RAISE EXCEPTION 'O frete não pode ser negativo.';
    END IF;
    IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
        RAISE EXCEPTION 'Adicione pelo menos um produto.';
    END IF;
    IF p_customer_id IS NULL OR NOT EXISTS (
        SELECT 1 FROM public.customers WHERE id = p_customer_id AND organization_id = v_organization_id
    ) THEN
        RAISE EXCEPTION 'Cliente não encontrado.';
    END IF;

    -- Os produtos de antes voltam ao estoque.
    FOR v_item IN
        SELECT product_id, quantity FROM public.order_items
        WHERE order_id = p_order_id AND product_id IS NOT NULL
    LOOP
        UPDATE public.products SET stock = stock + v_item.quantity, updated_at = now()
        WHERE id = v_item.product_id AND organization_id = v_organization_id;
        IF FOUND THEN
            PERFORM public.record_stock_movement(v_item.product_id, 'sale_cancel', v_item.quantity, p_order_id, 'Pedido alterado');
        END IF;
    END LOOP;
    DELETE FROM public.order_items WHERE order_id = p_order_id;

    -- Os produtos de agora saem do estoque, pelo preço de hoje.
    FOR v_item IN SELECT value FROM jsonb_array_elements(p_items) LOOP
        v_quantity := (v_item.value ->> 'quantity')::integer;
        IF v_quantity IS NULL OR v_quantity <= 0 THEN
            RAISE EXCEPTION 'Quantidade de produto inválida.';
        END IF;

        SELECT id, name, sku, price, stock INTO v_product
        FROM public.products
        WHERE id = (v_item.value ->> 'productId')::uuid
          AND organization_id = v_organization_id
          AND status = 'active'
        FOR UPDATE;
        IF NOT FOUND THEN
            RAISE EXCEPTION 'Produto não encontrado ou inativo.';
        END IF;
        IF v_quantity > v_product.stock THEN
            RAISE EXCEPTION 'Estoque insuficiente para o produto: %.', v_product.name;
        END IF;

        INSERT INTO public.order_items (order_id, organization_id, product_id, product_name, sku, quantity, unit_price, total_price)
        VALUES (p_order_id, v_organization_id, v_product.id, v_product.name, v_product.sku, v_quantity, v_product.price, v_product.price * v_quantity);

        UPDATE public.products SET stock = stock - v_quantity, updated_at = now() WHERE id = v_product.id;
        v_subtotal := v_subtotal + v_product.price * v_quantity;
    END LOOP;

    IF v_discount > v_subtotal THEN
        RAISE EXCEPTION 'O desconto não pode ser maior que o subtotal.';
    END IF;

    UPDATE public.orders
    SET customer_id = p_customer_id,
        subtotal = v_subtotal,
        discount = v_discount,
        shipping = v_shipping,
        total = v_subtotal - v_discount + v_shipping,
        notes = nullif(trim(coalesce(p_notes, '')), ''),
        updated_at = now()
    WHERE id = p_order_id;

    PERFORM public.sync_open_order_receivable(p_order_id);
END;
$$;

REVOKE ALL ON FUNCTION public.update_open_order(uuid, uuid, jsonb, numeric, numeric, text) FROM PUBLIC, anon, authenticated;

-- ------------------------------------------------------------
-- 4. Salvar pedido em aberto (novo ou de novo), sem receber
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.save_open_order(
    p_order_id uuid,
    p_customer_id uuid,
    p_items jsonb,
    p_discount numeric DEFAULT 0,
    p_shipping numeric DEFAULT 0,
    p_notes text DEFAULT NULL,
    p_sales_channel text DEFAULT NULL,
    p_payment_method text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_organization_id uuid := public.get_user_organization_id();
    v_customer_id uuid;
    v_order_id uuid := p_order_id;
    v_order public.orders%rowtype;
BEGIN
    IF auth.uid() IS NULL OR v_organization_id IS NULL THEN
        RAISE EXCEPTION 'Entre novamente no sistema para continuar.';
    END IF;
    IF coalesce(p_shipping, 0) < 0 THEN
        RAISE EXCEPTION 'O frete não pode ser negativo.';
    END IF;

    v_customer_id := coalesce(p_customer_id, public.default_sale_customer(v_organization_id));

    IF v_order_id IS NULL THEN
        IF NOT public.has_permission('orders', 'create') THEN
            RAISE EXCEPTION 'Você não tem permissão para registrar vendas.';
        END IF;
        v_order_id := public.create_order_with_items(v_customer_id, p_items, p_discount, coalesce(p_shipping, 0), nullif(p_payment_method, ''), p_notes);
    ELSE
        PERFORM public.update_open_order(v_order_id, v_customer_id, p_items, p_discount, p_shipping, p_notes);
    END IF;

    UPDATE public.orders
    SET sales_channel = coalesce(nullif(p_sales_channel, ''), sales_channel),
        payment_method = coalesce(nullif(p_payment_method, ''), payment_method),
        updated_at = now()
    WHERE id = v_order_id
    RETURNING * INTO v_order;

    RETURN jsonb_build_object('order_id', v_order.id, 'order_number', v_order.order_number, 'total', v_order.total);
END;
$$;

REVOKE ALL ON FUNCTION public.save_open_order(uuid, uuid, jsonb, numeric, numeric, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_open_order(uuid, uuid, jsonb, numeric, numeric, text, text, text) TO authenticated;

-- ------------------------------------------------------------
-- 5. PDV: finalizar venda nova ou um pedido em aberto reaberto
-- ------------------------------------------------------------
DROP FUNCTION IF EXISTS public.finish_pos_sale(uuid, jsonb, jsonb, uuid, numeric, text, date, numeric);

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
    p_sales_channel text DEFAULT NULL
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
    v_customer_id := coalesce(p_customer_id, public.default_sale_customer(v_organization_id));

    -- Venda nova ou o pedido em aberto que foi reaberto no PDV (gravado como está agora).
    IF p_order_id IS NULL THEN
        v_order_id := public.create_order_with_items(v_customer_id, p_items, p_discount, coalesce(p_shipping, 0), v_method, p_notes);
    ELSE
        PERFORM public.update_open_order(p_order_id, v_customer_id, p_items, p_discount, p_shipping, p_notes);
        v_order_id := p_order_id;
    END IF;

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

REVOKE ALL ON FUNCTION public.finish_pos_sale(uuid, jsonb, jsonb, uuid, numeric, text, date, numeric, uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.finish_pos_sale(uuid, jsonb, jsonb, uuid, numeric, text, date, numeric, uuid, text) TO authenticated;

COMMIT;

NOTIFY pgrst, 'reload schema';
