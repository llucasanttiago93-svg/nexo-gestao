-- ============================================================
-- 046_bling_buyers_and_invoice_numbering.sql
-- Nexo Gestão
--
--   1. Venda do Bling cujo comprador não está nos contatos: o cliente
--      é criado com nome, CPF/CNPJ, telefone, e-mail e endereço da venda.
--      Rodar a importação de novo liga as vendas que já tinham entrado
--      sem cliente (o resto continua sendo pulado).
--   2. bling_import_invoice_numbering: a próxima NF-e do Nexo continua
--      a numeração do Bling (nunca volta para trás).
--
-- Rode depois da 045.
-- ============================================================

BEGIN;

/** Acha o comprador; se não existir e tiver nome, cria com os dados da venda. */
CREATE OR REPLACE FUNCTION public.bling_buyer_customer(p_org uuid, p_order jsonb)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_id uuid := public.bling_find_customer(p_org, p_order ->> 'customer_document', p_order ->> 'customer_name');
    v_buyer jsonb := coalesce(p_order -> 'buyer', '{}'::jsonb);
    v_document text := nullif(p_order ->> 'customer_document', '');
BEGIN
    IF v_id IS NOT NULL OR nullif(btrim(p_order ->> 'customer_name'), '') IS NULL THEN
        RETURN v_id;
    END IF;

    IF v_document IS NOT NULL AND length(v_document) NOT IN (11, 14) THEN
        v_document := NULL;
    END IF;

    INSERT INTO public.customers (
        organization_id, user_id, name, document, email, phone, address, number, complement,
        neighborhood, city, state, zip_code, ie_status, notes, import_ref
    ) VALUES (
        p_org, auth.uid(),
        left(btrim(p_order ->> 'customer_name'), 200),
        v_document,
        nullif(v_buyer ->> 'email', ''),
        nullif(v_buyer ->> 'phone', ''),
        nullif(v_buyer ->> 'address', ''),
        nullif(v_buyer ->> 'number', ''),
        nullif(v_buyer ->> 'complement', ''),
        nullif(v_buyer ->> 'neighborhood', ''),
        nullif(v_buyer ->> 'city', ''),
        nullif(v_buyer ->> 'state', ''),
        nullif(v_buyer ->> 'zip_code', ''),
        'non_contributor',
        'Criado a partir de uma venda do Bling (não estava nos contatos).',
        'comprador:' || coalesce(v_document, lower(btrim(p_order ->> 'customer_name')))
    )
    ON CONFLICT (organization_id, import_ref) WHERE import_ref IS NOT NULL DO NOTHING
    RETURNING id INTO v_id;

    RETURN coalesce(v_id, public.bling_find_customer(p_org, v_document, p_order ->> 'customer_name'));
END;
$$;

REVOKE ALL ON FUNCTION public.bling_buyer_customer(uuid, jsonb) FROM PUBLIC;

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
BEGIN
    FOR v_row IN SELECT * FROM jsonb_array_elements(p_rows) LOOP
        SELECT id INTO v_existing
        FROM public.orders WHERE organization_id = v_org AND import_ref = v_row ->> 'ref';

        -- Já importada: só liga ao cliente, se tinha ficado sem.
        IF v_existing IS NOT NULL THEN
            UPDATE public.orders
            SET customer_id = public.bling_buyer_customer(v_org, v_row)
            WHERE id = v_existing AND customer_id IS NULL;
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
            'completed',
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

CREATE OR REPLACE FUNCTION public.bling_import_invoice_numbering(p_series integer, p_last_number integer)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_org uuid := public.bling_import_begin();
    v_next integer := p_last_number + 1;
    v_changed integer;
BEGIN
    IF p_series NOT BETWEEN 0 AND 999 OR p_last_number NOT BETWEEN 1 AND 999999998 THEN
        RAISE EXCEPTION 'Numeração de nota inválida.';
    END IF;

    INSERT INTO public.fiscal_settings (organization_id, nfe_series, nfe_next_number)
    VALUES (v_org, p_series, v_next)
    ON CONFLICT (organization_id) DO UPDATE
    SET nfe_series = EXCLUDED.nfe_series,
        nfe_next_number = CASE
            WHEN fiscal_settings.nfe_series = EXCLUDED.nfe_series
                THEN greatest(fiscal_settings.nfe_next_number, EXCLUDED.nfe_next_number)
            ELSE EXCLUDED.nfe_next_number
        END,
        updated_at = now()
    WHERE fiscal_settings.nfe_series <> EXCLUDED.nfe_series
       OR fiscal_settings.nfe_next_number < EXCLUDED.nfe_next_number;

    GET DIAGNOSTICS v_changed = ROW_COUNT;
    RETURN v_changed;
END;
$$;

REVOKE ALL ON FUNCTION public.bling_import_invoice_numbering(integer, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.bling_import_invoice_numbering(integer, integer) TO authenticated;

COMMIT;
