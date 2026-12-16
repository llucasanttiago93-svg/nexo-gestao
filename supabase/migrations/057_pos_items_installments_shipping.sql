-- ============================================================
-- 057_pos_items_installments_shipping.sql
-- Nexo Gestão
--
-- PDV no jeito do Bling:
--
--   * Item com preço e desconto próprios: order_items.discount (em reais).
--     total_price = preço × quantidade − desconto do item. O subtotal do
--     pedido é a soma dos itens já com o desconto de cada um. A nota fiscal
--     manda esse desconto no item; a devolução devolve o valor líquido.
--   * Pedido novo do PDV e do "Salvar em aberto" não usa mais
--     create_order_with_items (que só aceitava o preço do cadastro).
--   * Parcelas como no Bling: cada forma de pagamento vira uma parcela da
--     conta a receber, com data e observação. Data de hoje = recebido agora
--     (entra no caixa); data futura ou fiado = fica em aberto.
--   * Frete do pedido: sem frete, valor digitado, Correios (serviço e caixa
--     escolhidos) ou motoboy próprio. Fica guardado para a nota e a etiqueta.
--
-- Rode depois da 056.
-- ============================================================

BEGIN;

-- ------------------------------------------------------------
-- 1. Colunas novas
-- ------------------------------------------------------------
ALTER TABLE public.order_items
    ADD COLUMN IF NOT EXISTS discount numeric(12,2) NOT NULL DEFAULT 0 CHECK (discount >= 0);

ALTER TABLE public.orders
    ADD COLUMN IF NOT EXISTS shipping_mode text
        CHECK (shipping_mode IS NULL OR shipping_mode IN ('none', 'manual', 'correios', 'own_courier')),
    ADD COLUMN IF NOT EXISTS shipping_service_code text,
    ADD COLUMN IF NOT EXISTS shipping_service_name text CHECK (shipping_service_name IS NULL OR length(shipping_service_name) <= 80),
    ADD COLUMN IF NOT EXISTS package_weight_kg numeric(10,3) CHECK (package_weight_kg IS NULL OR package_weight_kg >= 0),
    ADD COLUMN IF NOT EXISTS package_width_cm numeric(8,1) CHECK (package_width_cm IS NULL OR package_width_cm >= 0),
    ADD COLUMN IF NOT EXISTS package_height_cm numeric(8,1) CHECK (package_height_cm IS NULL OR package_height_cm >= 0),
    ADD COLUMN IF NOT EXISTS package_length_cm numeric(8,1) CHECK (package_length_cm IS NULL OR package_length_cm >= 0);

-- ------------------------------------------------------------
-- 2. Grava os itens do pedido (preço e desconto de cada um) e tira do estoque.
--    p_items: [{ productId, quantity, unitPrice?, discount? }]. Sem unitPrice, o preço do cadastro.
--    Devolve o subtotal (soma dos itens já com o desconto de cada um).
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.write_order_items(p_order_id uuid, p_organization_id uuid, p_items jsonb)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_item jsonb;
    v_product record;
    v_quantity integer;
    v_price numeric(12,2);
    v_discount numeric(12,2);
    v_subtotal numeric(12,2) := 0;
BEGIN
    IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
        RAISE EXCEPTION 'Adicione pelo menos um produto.';
    END IF;

    FOR v_item IN SELECT value FROM jsonb_array_elements(p_items) LOOP
        v_quantity := (v_item ->> 'quantity')::integer;
        IF v_quantity IS NULL OR v_quantity <= 0 THEN
            RAISE EXCEPTION 'Quantidade de produto inválida.';
        END IF;

        SELECT id, name, sku, price, stock INTO v_product
        FROM public.products
        WHERE id = (v_item ->> 'productId')::uuid
          AND organization_id = p_organization_id
          AND status = 'active'
        FOR UPDATE;
        IF NOT FOUND THEN
            RAISE EXCEPTION 'Produto não encontrado ou inativo.';
        END IF;
        IF v_quantity > v_product.stock THEN
            RAISE EXCEPTION 'Estoque insuficiente para o produto: %.', v_product.name;
        END IF;

        v_price := round(coalesce((v_item ->> 'unitPrice')::numeric, v_product.price), 2);
        v_discount := round(coalesce((v_item ->> 'discount')::numeric, 0), 2);
        IF v_price < 0 THEN
            RAISE EXCEPTION 'O valor de "%" não pode ser negativo.', v_product.name;
        END IF;
        IF v_discount < 0 OR v_discount > v_price * v_quantity THEN
            RAISE EXCEPTION 'O desconto de "%" não pode ser maior que o valor do item.', v_product.name;
        END IF;

        INSERT INTO public.order_items (order_id, organization_id, product_id, product_name, sku, quantity, unit_price, discount, total_price)
        VALUES (p_order_id, p_organization_id, v_product.id, v_product.name, v_product.sku, v_quantity, v_price, v_discount,
                v_price * v_quantity - v_discount);

        UPDATE public.products SET stock = stock - v_quantity, updated_at = now() WHERE id = v_product.id;
        v_subtotal := v_subtotal + v_price * v_quantity - v_discount;
    END LOOP;

    RETURN v_subtotal;
END;
$$;

REVOKE ALL ON FUNCTION public.write_order_items(uuid, uuid, jsonb) FROM PUBLIC, anon, authenticated;

-- ------------------------------------------------------------
-- 3. Totais do pedido a partir do subtotal (desconto do pedido e frete)
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.apply_order_totals(p_order_id uuid, p_subtotal numeric, p_discount numeric, p_shipping numeric)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_discount numeric(12,2) := round(greatest(coalesce(p_discount, 0), 0), 2);
    v_shipping numeric(12,2) := round(coalesce(p_shipping, 0), 2);
BEGIN
    IF v_shipping < 0 THEN
        RAISE EXCEPTION 'O frete não pode ser negativo.';
    END IF;
    IF v_discount > p_subtotal THEN
        RAISE EXCEPTION 'O desconto não pode ser maior que o subtotal.';
    END IF;

    UPDATE public.orders
    SET subtotal = p_subtotal, discount = v_discount, shipping = v_shipping,
        total = p_subtotal - v_discount + v_shipping, updated_at = now()
    WHERE id = p_order_id;
END;
$$;

REVOKE ALL ON FUNCTION public.apply_order_totals(uuid, numeric, numeric, numeric) FROM PUBLIC, anon, authenticated;

-- ------------------------------------------------------------
-- 4. Frete do pedido: { mode, serviceCode, serviceName, weightKg, widthCm, heightCm, lengthCm }
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_order_shipping_details(p_order_id uuid, p_details jsonb)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF p_details IS NULL OR jsonb_typeof(p_details) <> 'object' THEN
        RETURN;
    END IF;
    IF coalesce(p_details ->> 'mode', 'none') NOT IN ('none', 'manual', 'correios', 'own_courier') THEN
        RAISE EXCEPTION 'Escolha como o pedido vai ser entregue.';
    END IF;

    UPDATE public.orders
    SET shipping_mode = coalesce(p_details ->> 'mode', 'none'),
        shipping_service_code = nullif(p_details ->> 'serviceCode', ''),
        shipping_service_name = left(nullif(p_details ->> 'serviceName', ''), 80),
        package_weight_kg = nullif(p_details ->> 'weightKg', '')::numeric,
        package_width_cm = nullif(p_details ->> 'widthCm', '')::numeric,
        package_height_cm = nullif(p_details ->> 'heightCm', '')::numeric,
        package_length_cm = nullif(p_details ->> 'lengthCm', '')::numeric,
        updated_at = now()
    WHERE id = p_order_id;
END;
$$;

REVOKE ALL ON FUNCTION public.set_order_shipping_details(uuid, jsonb) FROM PUBLIC, anon, authenticated;

-- ------------------------------------------------------------
-- 5. Cria o pedido em aberto (sem receber), com preço e desconto por item
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.create_open_order(
    p_customer_id uuid,
    p_items jsonb,
    p_discount numeric,
    p_shipping numeric,
    p_notes text,
    p_payment_method text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_organization_id uuid := public.get_user_organization_id();
    v_order_id uuid;
    v_subtotal numeric(12,2);
BEGIN
    IF auth.uid() IS NULL OR v_organization_id IS NULL THEN
        RAISE EXCEPTION 'Entre novamente no sistema para continuar.';
    END IF;
    IF NOT public.has_permission('orders', 'create') THEN
        RAISE EXCEPTION 'Você não tem permissão para registrar vendas.';
    END IF;
    IF p_customer_id IS NULL OR NOT EXISTS (
        SELECT 1 FROM public.customers WHERE id = p_customer_id AND organization_id = v_organization_id
    ) THEN
        RAISE EXCEPTION 'Cliente não encontrado.';
    END IF;

    INSERT INTO public.orders (user_id, organization_id, customer_id, status, payment_status, payment_method,
                               subtotal, discount, shipping, total, notes)
    VALUES (auth.uid(), v_organization_id, p_customer_id, 'pending', 'pending', nullif(p_payment_method, ''),
            0, 0, 0, 0, nullif(trim(coalesce(p_notes, '')), ''))
    RETURNING id INTO v_order_id;

    v_subtotal := public.write_order_items(v_order_id, v_organization_id, p_items);
    PERFORM public.apply_order_totals(v_order_id, v_subtotal, p_discount, p_shipping);
    PERFORM public.sync_open_order_receivable(v_order_id);
    RETURN v_order_id;
END;
$$;

REVOKE ALL ON FUNCTION public.create_open_order(uuid, jsonb, numeric, numeric, text, text) FROM PUBLIC, anon, authenticated;

-- ------------------------------------------------------------
-- 6. Mudar pedido em aberto: agora com preço e desconto por item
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
    v_subtotal numeric(12,2);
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

    v_subtotal := public.write_order_items(p_order_id, v_organization_id, p_items);

    UPDATE public.orders
    SET customer_id = p_customer_id, notes = nullif(trim(coalesce(p_notes, '')), ''), updated_at = now()
    WHERE id = p_order_id;
    PERFORM public.apply_order_totals(p_order_id, v_subtotal, p_discount, p_shipping);
    PERFORM public.sync_open_order_receivable(p_order_id);
END;
$$;

REVOKE ALL ON FUNCTION public.update_open_order(uuid, uuid, jsonb, numeric, numeric, text) FROM PUBLIC, anon, authenticated;

-- ------------------------------------------------------------
-- 7. Salvar pedido em aberto (novo ou de novo), agora com o frete detalhado
-- ------------------------------------------------------------
DROP FUNCTION IF EXISTS public.save_open_order(uuid, uuid, jsonb, numeric, numeric, text, text, text);

CREATE OR REPLACE FUNCTION public.save_open_order(
    p_order_id uuid,
    p_customer_id uuid,
    p_items jsonb,
    p_discount numeric DEFAULT 0,
    p_shipping numeric DEFAULT 0,
    p_notes text DEFAULT NULL,
    p_sales_channel text DEFAULT NULL,
    p_payment_method text DEFAULT NULL,
    p_shipping_details jsonb DEFAULT NULL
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

    v_customer_id := coalesce(p_customer_id, public.default_sale_customer(v_organization_id));

    IF v_order_id IS NULL THEN
        v_order_id := public.create_open_order(v_customer_id, p_items, p_discount, p_shipping, p_notes, p_payment_method);
    ELSE
        PERFORM public.update_open_order(v_order_id, v_customer_id, p_items, p_discount, p_shipping, p_notes);
    END IF;

    PERFORM public.set_order_shipping_details(v_order_id, p_shipping_details);

    UPDATE public.orders
    SET sales_channel = coalesce(nullif(p_sales_channel, ''), sales_channel),
        payment_method = coalesce(nullif(p_payment_method, ''), payment_method),
        updated_at = now()
    WHERE id = v_order_id
    RETURNING * INTO v_order;

    RETURN jsonb_build_object('order_id', v_order.id, 'order_number', v_order.order_number, 'total', v_order.total);
END;
$$;

REVOKE ALL ON FUNCTION public.save_open_order(uuid, uuid, jsonb, numeric, numeric, text, text, text, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_open_order(uuid, uuid, jsonb, numeric, numeric, text, text, text, jsonb) TO authenticated;

-- ------------------------------------------------------------
-- 8. Parcelas da venda: uma por forma de pagamento, como no Bling.
--    Hoje = recebe agora (o crédito do cliente abate); futuro ou fiado = fica em aberto.
--    Devolve quanto ficou em aberto.
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.write_sale_installments(
    p_order_id uuid,
    p_payments jsonb,
    p_customer_id uuid,
    p_due_date date
)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_order public.orders%rowtype;
    v_receivable_id uuid;
    v_account_id uuid := public.get_or_create_default_finance_account();
    v_payment jsonb;
    v_index integer := 0;
    v_method text;
    v_amount numeric(12,2);
    v_due date;
    v_installment_id uuid;
    v_open numeric(12,2) := 0;
BEGIN
    SELECT * INTO v_order FROM public.orders WHERE id = p_order_id;
    PERFORM public.sync_open_order_receivable(p_order_id);
    SELECT id INTO v_receivable_id FROM public.accounts_receivable
    WHERE order_id = p_order_id AND organization_id = v_order.organization_id LIMIT 1;

    -- Pedido novo ou em aberto sem nada recebido: as parcelas são refeitas do jeito escolhido.
    DELETE FROM public.accounts_receivable_installments WHERE receivable_id = v_receivable_id;

    FOR v_payment IN SELECT value FROM jsonb_array_elements(p_payments) LOOP
        v_index := v_index + 1;
        v_method := v_payment ->> 'method';
        v_amount := round((v_payment ->> 'amount')::numeric, 2);
        v_due := coalesce(
            nullif(v_payment ->> 'due_date', '')::date,
            CASE WHEN v_method = 'on_account' THEN coalesce(p_due_date, current_date + 30) ELSE current_date END
        );
        IF v_due < current_date THEN
            RAISE EXCEPTION 'A data da parcela % não pode ser um dia que já passou.', v_index;
        END IF;
        IF v_method = 'cash' AND v_due > current_date THEN
            RAISE EXCEPTION 'Dinheiro é recebido na hora: a parcela % precisa ser de hoje.', v_index;
        END IF;

        INSERT INTO public.accounts_receivable_installments (
            receivable_id, organization_id, installment_number, due_date, amount, paid_amount, status, payment_method, notes
        )
        VALUES (v_receivable_id, v_order.organization_id, v_index, v_due, v_amount, 0, 'open', v_method,
                left(nullif(trim(coalesce(v_payment ->> 'notes', '')), ''), 200))
        RETURNING id INTO v_installment_id;

        IF v_method = 'customer_credit' THEN
            PERFORM public.apply_credit_to_installment(v_installment_id, p_customer_id, v_amount);
        ELSIF v_method <> 'on_account' AND v_due = current_date THEN
            PERFORM public.pay_receivable_installment(v_installment_id, v_account_id, v_amount);
        ELSE
            v_open := v_open + v_amount;
        END IF;
    END LOOP;

    UPDATE public.accounts_receivable SET total_amount = v_order.total, updated_at = now() WHERE id = v_receivable_id;
    RETURN v_open;
END;
$$;

REVOKE ALL ON FUNCTION public.write_sale_installments(uuid, jsonb, uuid, date) FROM PUBLIC, anon, authenticated;

-- ------------------------------------------------------------
-- 9. PDV: finalizar com parcelas e frete detalhado
-- ------------------------------------------------------------
DROP FUNCTION IF EXISTS public.finish_pos_sale(uuid, jsonb, jsonb, uuid, numeric, text, date, numeric, uuid, text);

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
    p_shipping_details jsonb DEFAULT NULL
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

    -- Vai entregar (frete com valor, Correios ou motoboy): fica "Processando" até sair.
    v_delivers := coalesce(p_shipping, 0) > 0 OR coalesce(p_shipping_details ->> 'mode', 'none') <> 'none';

    UPDATE public.orders
    SET status = CASE WHEN v_delivers THEN 'processing' ELSE 'completed' END,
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

REVOKE ALL ON FUNCTION public.finish_pos_sale(uuid, jsonb, jsonb, uuid, numeric, text, date, numeric, uuid, text, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.finish_pos_sale(uuid, jsonb, jsonb, uuid, numeric, text, date, numeric, uuid, text, jsonb) TO authenticated;

-- ------------------------------------------------------------
-- 10. Devolução devolve o valor líquido do item (com o desconto dele)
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
        VALUES (v_organization_id, v_return_id, v_item.id, v_item.product_id, v_quantity, round(v_item.total_price / v_item.quantity, 2));

        IF v_item.product_id IS NOT NULL THEN
            UPDATE public.products SET stock = stock + v_quantity, updated_at = now()
            WHERE id = v_item.product_id AND organization_id = v_organization_id;
            PERFORM public.record_stock_movement(
                v_item.product_id, 'return', v_quantity, p_order_id,
                'Devolução do pedido #' || v_order.order_number
            );
        END IF;

        -- Valor líquido do item (preço × quantidade − desconto do item), proporcional ao que voltou.
        v_gross := v_gross + round(v_quantity * v_item.total_price / v_item.quantity, 2);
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

COMMIT;

NOTIFY pgrst, 'reload schema';
