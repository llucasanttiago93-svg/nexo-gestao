-- ============================================================
-- 021_plan_limits.sql
-- Nexo Gestão
--
-- Faz o banco respeitar os limites do plano da empresa:
--   * produtos cadastrados   (plans.max_products)
--   * usuários na equipe     (plans.max_users: membros + convites pendentes)
--   * pedidos por mês        (plans.max_orders_per_month)
--
-- Depende da 020 (planos e assinaturas).
-- Limite vazio (NULL) = sem limite. Empresa sem assinatura = sem limite.
-- O erro usa o código 'NXLIM' para o app mostrar a mensagem como está.
-- ============================================================

BEGIN;

-- ------------------------------------------------------------
-- 1. Limite do plano da empresa para um recurso
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.organization_plan_limit(
    p_organization_id uuid,
    p_resource text
)
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT CASE p_resource
        WHEN 'products' THEN p.max_products
        WHEN 'users'    THEN p.max_users
        WHEN 'orders'   THEN p.max_orders_per_month
    END
    FROM public.organization_subscriptions s
    JOIN public.plans p ON p.slug = s.plan_slug
    WHERE s.organization_id = p_organization_id;
$$;

REVOKE ALL ON FUNCTION public.organization_plan_limit(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.organization_plan_limit(uuid, text) TO authenticated;

-- ------------------------------------------------------------
-- 2. Quanto a empresa já usa de cada recurso
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.organization_resource_usage(
    p_organization_id uuid,
    p_resource text,
    p_include_pending_invites boolean DEFAULT true
)
RETURNS integer
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_count integer := 0;
BEGIN
    IF p_resource = 'products' THEN
        SELECT count(*) INTO v_count
        FROM public.products
        WHERE organization_id = p_organization_id;

    ELSIF p_resource = 'orders' THEN
        SELECT count(*) INTO v_count
        FROM public.orders
        WHERE organization_id = p_organization_id
          AND created_at >= date_trunc('month', now());

    ELSIF p_resource = 'users' THEN
        SELECT count(*) INTO v_count
        FROM public.organization_members
        WHERE organization_id = p_organization_id;

        IF p_include_pending_invites THEN
            v_count := v_count + (
                SELECT count(*)
                FROM public.organization_invitations
                WHERE organization_id = p_organization_id
                  AND status = 'pending'
                  AND expires_at > now()
            );
        END IF;
    END IF;

    RETURN v_count;
END;
$$;

REVOKE ALL ON FUNCTION public.organization_resource_usage(uuid, text, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.organization_resource_usage(uuid, text, boolean) TO authenticated;

-- ------------------------------------------------------------
-- 3. Gatilho que barra o cadastro acima do limite
--    TG_ARGV[0] = recurso ('products', 'orders', 'users')
--    TG_ARGV[1] = 'members' quando o gatilho é da tabela de membros
--                 (o convite já foi contado; só os membros contam)
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.enforce_plan_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_resource text := TG_ARGV[0];
    v_limit integer;
    v_usage integer;
    v_label text;
BEGIN
    v_limit := public.organization_plan_limit(NEW.organization_id, v_resource);

    IF v_limit IS NULL THEN
        RETURN NEW;
    END IF;

    v_usage := public.organization_resource_usage(
        NEW.organization_id,
        v_resource,
        coalesce(TG_ARGV[1], '') <> 'members'
    );

    IF v_usage >= v_limit THEN
        v_label := CASE v_resource
            WHEN 'products' THEN format('%s produtos', v_limit)
            WHEN 'orders'   THEN format('%s pedidos por mês', v_limit)
            ELSE format('%s usuário(s)', v_limit)
        END;

        RAISE EXCEPTION 'Seu plano permite até %. Mude de plano para continuar.', v_label
            USING ERRCODE = 'NXLIM';
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS enforce_products_plan_limit ON public.products;
CREATE TRIGGER enforce_products_plan_limit
    BEFORE INSERT ON public.products
    FOR EACH ROW EXECUTE FUNCTION public.enforce_plan_limit('products');

DROP TRIGGER IF EXISTS enforce_orders_plan_limit ON public.orders;
CREATE TRIGGER enforce_orders_plan_limit
    BEFORE INSERT ON public.orders
    FOR EACH ROW EXECUTE FUNCTION public.enforce_plan_limit('orders');

DROP TRIGGER IF EXISTS enforce_invitations_plan_limit ON public.organization_invitations;
CREATE TRIGGER enforce_invitations_plan_limit
    BEFORE INSERT ON public.organization_invitations
    FOR EACH ROW EXECUTE FUNCTION public.enforce_plan_limit('users');

DROP TRIGGER IF EXISTS enforce_members_plan_limit ON public.organization_members;
CREATE TRIGGER enforce_members_plan_limit
    BEFORE INSERT ON public.organization_members
    FOR EACH ROW EXECUTE FUNCTION public.enforce_plan_limit('users', 'members');

COMMIT;

-- ------------------------------------------------------------
-- Conferência (só leitura): uso e limite da sua empresa
-- ------------------------------------------------------------
-- SELECT r.resource,
--        public.organization_resource_usage(o.id, r.resource) AS em_uso,
--        public.organization_plan_limit(o.id, r.resource)     AS limite
-- FROM public.organizations o
-- CROSS JOIN (VALUES ('products'), ('orders'), ('users')) AS r(resource);
