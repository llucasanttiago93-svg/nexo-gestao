-- ============================================================
-- 050_dashboard_insights.sql
-- Nexo Gestão
--
--   1. Clientes: data de nascimento; clientes do Bling com a data de
--      cadastro certa ("Cliente desde" ou a primeira compra), em vez
--      da data da importação (o painel achava que todos eram novos).
--   2. Meta de vendas do mês (tabela sales_goals, uma linha por empresa).
--   3. dashboard_insights(): tudo o que o painel mostra além do básico,
--      numa chamada só (saldos, a receber/a pagar da semana, pedidos
--      para enviar, lucro do mês, canais, mais vendidos, meta, clientes
--      sumidos, aniversariantes).
--   4. dashboard_low_stock(): estoque baixo que importa (com mínimo
--      cadastrado, ou zerado e vendido nos últimos 90 dias).
--
-- Rode depois da 049.
-- ============================================================

BEGIN;

-- ------------------------------------------------------------
-- 1. Clientes
-- ------------------------------------------------------------
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS birth_date date;

-- Cadastro do cliente importado = primeira compra (quando ela é mais antiga).
UPDATE public.customers c
SET created_at = f.first_order
FROM (
    SELECT customer_id, min(created_at) AS first_order
    FROM public.orders
    WHERE customer_id IS NOT NULL
    GROUP BY customer_id
) f
WHERE f.customer_id = c.id AND c.import_ref IS NOT NULL AND f.first_order < c.created_at;

-- { ref, since: "AAAA-MM-DD", birth_date: "AAAA-MM-DD" }
CREATE OR REPLACE FUNCTION public.bling_import_customer_details(p_rows jsonb)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_org uuid := public.bling_import_begin();
    v_count integer;
BEGIN
    UPDATE public.customers c
    SET created_at = CASE
            WHEN nullif(r ->> 'since', '') IS NOT NULL AND (r ->> 'since')::date < c.created_at::date
                THEN ((r ->> 'since') || ' 12:00:00-03')::timestamptz
            ELSE c.created_at
        END,
        birth_date = coalesce(c.birth_date, nullif(r ->> 'birth_date', '')::date)
    FROM jsonb_array_elements(p_rows) r
    WHERE c.organization_id = v_org AND c.import_ref = r ->> 'ref';

    GET DIAGNOSTICS v_count = ROW_COUNT;
    RETURN v_count;
END;
$$;

REVOKE ALL ON FUNCTION public.bling_import_customer_details(jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.bling_import_customer_details(jsonb) TO authenticated;

-- ------------------------------------------------------------
-- 2. Meta do mês
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.sales_goals (
    organization_id uuid PRIMARY KEY REFERENCES public.organizations(id) ON DELETE CASCADE,
    monthly_amount numeric(12,2) NOT NULL DEFAULT 0 CHECK (monthly_amount >= 0),
    updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.sales_goals ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Members can view sales goal" ON public.sales_goals;
CREATE POLICY "Members can view sales goal"
ON public.sales_goals FOR SELECT TO authenticated
USING (organization_id = public.get_user_organization_id());

GRANT SELECT ON public.sales_goals TO authenticated;

CREATE OR REPLACE FUNCTION public.set_monthly_sales_goal(p_amount numeric)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_org uuid := public.get_user_organization_id();
BEGIN
    IF v_org IS NULL OR NOT public.has_permission('reports', 'view') THEN
        RAISE EXCEPTION 'Você não tem permissão para mudar a meta.';
    END IF;
    IF p_amount IS NULL OR p_amount < 0 OR p_amount > 100000000 THEN
        RAISE EXCEPTION 'Meta inválida.';
    END IF;

    INSERT INTO public.sales_goals (organization_id, monthly_amount, updated_at)
    VALUES (v_org, p_amount, now())
    ON CONFLICT (organization_id) DO UPDATE SET monthly_amount = EXCLUDED.monthly_amount, updated_at = now();
END;
$$;

REVOKE ALL ON FUNCTION public.set_monthly_sales_goal(numeric) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.set_monthly_sales_goal(numeric) TO authenticated;

-- ------------------------------------------------------------
-- 3. Painel
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.dashboard_insights()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_org uuid := public.get_user_organization_id();
    v_today date := (now() AT TIME ZONE 'America/Sao_Paulo')::date;
    v_month_start timestamptz := (date_trunc('month', v_today::timestamp) AT TIME ZONE 'America/Sao_Paulo');
    v_result jsonb;
    -- Saldos, contas e lucro só para quem vê o Financeiro.
    v_finance boolean := public.has_permission('finance', 'view');
BEGIN
    IF v_org IS NULL THEN
        RAISE EXCEPTION 'Usuário sem empresa.';
    END IF;

    WITH month_orders AS (
        SELECT o.id, o.total, o.payment_method, o.sales_channel
        FROM public.orders o
        WHERE o.organization_id = v_org AND o.status <> 'cancelled' AND o.created_at >= v_month_start
    ),
    month_items AS (
        SELECT i.product_id, i.product_name, i.quantity, i.total_price, coalesce(p.cost_price, 0) AS cost
        FROM public.order_items i
        JOIN month_orders m ON m.id = i.order_id
        LEFT JOIN public.products p ON p.id = i.product_id
    ),
    fees AS (
        SELECT coalesce(sum(round(m.total * f.fee_percent / 100 + f.fee_fixed, 2)), 0) AS total
        FROM month_orders m
        JOIN public.payment_method_fees f ON f.organization_id = v_org AND f.method = m.payment_method
        WHERE m.total > 0
    ),
    customer_stats AS (
        SELECT o.customer_id, count(*) AS orders, sum(o.total) AS spent, max(o.created_at) AS last_order
        FROM public.orders o
        WHERE o.organization_id = v_org AND o.status <> 'cancelled' AND o.customer_id IS NOT NULL
        GROUP BY o.customer_id
    )
    SELECT jsonb_build_object(
        'can_see_finance', v_finance,
        'accounts', coalesce((
            SELECT jsonb_agg(jsonb_build_object('name', a.name, 'balance', a.current_balance) ORDER BY a.current_balance DESC)
            FROM public.finance_accounts a WHERE a.organization_id = v_org AND a.is_active AND v_finance
        ), '[]'::jsonb),
        'receivable_week', (
            SELECT coalesce(sum(i.amount - i.paid_amount), 0) FROM public.accounts_receivable_installments i
            WHERE i.organization_id = v_org AND i.status IN ('open', 'partially_paid', 'overdue')
              AND i.due_date <= v_today + 7 AND v_finance
        ),
        'payable_week', (
            SELECT coalesce(sum(i.amount - i.paid_amount), 0) FROM public.accounts_payable_installments i
            WHERE i.organization_id = v_org AND i.status IN ('open', 'partially_paid', 'overdue')
              AND i.due_date <= v_today + 7 AND v_finance
        ),
        'orders_to_ship', (
            SELECT count(*) FROM public.orders o
            WHERE o.organization_id = v_org AND o.status IN ('pending', 'confirmed', 'processing')
        ),
        'month_revenue', (SELECT coalesce(sum(total), 0) FROM month_orders),
        'month_cost', CASE WHEN v_finance THEN (SELECT coalesce(sum(cost * quantity), 0) FROM month_items) ELSE 0 END,
        'month_fees', CASE WHEN v_finance THEN (SELECT total FROM fees) ELSE 0 END,
        'monthly_goal', coalesce((SELECT monthly_amount FROM public.sales_goals WHERE organization_id = v_org), 0),
        'channels', coalesce((
            SELECT jsonb_agg(jsonb_build_object('channel', channel, 'orders', orders, 'revenue', revenue) ORDER BY revenue DESC)
            FROM (
                SELECT coalesce(sales_channel, '') AS channel, count(*) AS orders, sum(total) AS revenue
                FROM month_orders GROUP BY 1
            ) c
        ), '[]'::jsonb),
        'top_products', coalesce((
            SELECT jsonb_agg(jsonb_build_object('name', name, 'quantity', quantity, 'revenue', revenue) ORDER BY revenue DESC)
            FROM (
                SELECT min(product_name) AS name, sum(quantity) AS quantity, sum(total_price) AS revenue
                FROM month_items GROUP BY coalesce(product_id::text, product_name)
                ORDER BY sum(total_price) DESC LIMIT 5
            ) t
        ), '[]'::jsonb),
        'lapsed_customers', coalesce((
            SELECT jsonb_agg(jsonb_build_object(
                'id', c.id, 'name', c.name, 'phone', c.phone, 'orders', s.orders,
                'spent', s.spent, 'last_order', s.last_order
            ) ORDER BY s.spent DESC)
            FROM (
                SELECT * FROM customer_stats
                WHERE orders >= 2
                  AND last_order < now() - interval '60 days'
                  AND last_order >= now() - interval '365 days'
                ORDER BY spent DESC LIMIT 6
            ) s
            JOIN public.customers c ON c.id = s.customer_id
        ), '[]'::jsonb),
        'birthdays', coalesce((
            SELECT jsonb_agg(jsonb_build_object('id', id, 'name', name, 'phone', phone, 'day', next_day) ORDER BY next_day)
            FROM (
                SELECT c.id, c.name, c.phone,
                    -- Aniversário deste ano; se já passou, o do ano que vem (29/02 vira 28/02).
                    CASE
                        WHEN (c.birth_date + make_interval(years => extract(year FROM age(v_today, c.birth_date))::int))::date = v_today
                            THEN v_today
                        ELSE (c.birth_date + make_interval(years => extract(year FROM age(v_today, c.birth_date))::int + 1))::date
                    END AS next_day
                FROM public.customers c
                WHERE c.organization_id = v_org AND c.birth_date IS NOT NULL AND c.birth_date <= v_today
            ) b
            WHERE next_day BETWEEN v_today AND v_today + 7
        ), '[]'::jsonb)
    ) INTO v_result;

    RETURN v_result;
END;
$$;

REVOKE ALL ON FUNCTION public.dashboard_insights() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.dashboard_insights() TO authenticated;

-- ------------------------------------------------------------
-- 4. Estoque baixo que importa
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.dashboard_low_stock(p_limit integer DEFAULT 10)
RETURNS TABLE (id uuid, name text, stock integer, min_stock integer)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT p.id, p.name, p.stock, p.min_stock
    FROM public.products p
    WHERE p.organization_id = public.get_user_organization_id()
      AND p.status = 'active' AND NOT p.has_variations
      AND (
          (p.min_stock > 0 AND p.stock <= p.min_stock)
          OR (p.stock <= 0 AND EXISTS (
              SELECT 1 FROM public.order_items i
              JOIN public.orders o ON o.id = i.order_id
              WHERE i.product_id = p.id AND o.status <> 'cancelled'
                AND o.created_at >= now() - interval '90 days'
          ))
      )
    ORDER BY (p.min_stock > 0) DESC, p.stock - p.min_stock, p.name
    LIMIT least(greatest(coalesce(p_limit, 10), 1), 50);
$$;

REVOKE ALL ON FUNCTION public.dashboard_low_stock(integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.dashboard_low_stock(integer) TO authenticated;

COMMIT;
