-- ============================================================
-- 025_purchases.sql
-- Nexo Gestão
--
-- Registro de compras (entrada de mercadoria), numa transação só:
--   1. grava a compra e os itens;
--   2. soma a quantidade no estoque de cada produto;
--   3. atualiza o preço de custo do produto com o custo da compra;
--   4. cria a conta a pagar, dividida em parcelas mensais
--      (create_payable_with_installments).
-- Se qualquer passo falhar, nada é gravado.
--
-- As tabelas só podem ser lidas pelo app; a gravação acontece
-- apenas pela função create_purchase.
--
-- Rode depois da 024 (fornecedores).
-- ============================================================

BEGIN;

-- ------------------------------------------------------------
-- 1. Tabelas
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.purchases (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    supplier_id uuid NOT NULL REFERENCES public.suppliers(id) ON DELETE RESTRICT,

    number integer NOT NULL,
    purchase_date date NOT NULL DEFAULT current_date,
    total numeric(12, 2) NOT NULL DEFAULT 0 CHECK (total >= 0),
    installments integer NOT NULL DEFAULT 1 CHECK (installments BETWEEN 1 AND 120),
    payable_id uuid REFERENCES public.accounts_payable(id) ON DELETE SET NULL,
    notes text,

    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT purchases_number_unique UNIQUE (organization_id, number)
);

CREATE INDEX IF NOT EXISTS purchases_organization_date_idx
    ON public.purchases(organization_id, purchase_date DESC);

CREATE INDEX IF NOT EXISTS purchases_supplier_idx
    ON public.purchases(supplier_id);

CREATE TABLE IF NOT EXISTS public.purchase_items (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    purchase_id uuid NOT NULL REFERENCES public.purchases(id) ON DELETE CASCADE,
    product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,

    quantity integer NOT NULL CHECK (quantity > 0),
    unit_cost numeric(12, 2) NOT NULL CHECK (unit_cost >= 0),
    total numeric(12, 2) NOT NULL CHECK (total >= 0),

    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS purchase_items_purchase_idx
    ON public.purchase_items(purchase_id);

CREATE INDEX IF NOT EXISTS purchase_items_product_idx
    ON public.purchase_items(product_id);

GRANT SELECT ON public.purchases TO authenticated;
GRANT SELECT ON public.purchase_items TO authenticated;

-- ------------------------------------------------------------
-- 2. Proteção entre empresas (RLS): só leitura da própria empresa
-- ------------------------------------------------------------
ALTER TABLE public.purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.purchase_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Members can view organization purchases" ON public.purchases;
CREATE POLICY "Members can view organization purchases"
ON public.purchases
FOR SELECT
TO authenticated
USING (
    organization_id = public.get_user_organization_id()
    AND public.has_permission('purchases', 'view')
);

DROP POLICY IF EXISTS "Members can view organization purchase items" ON public.purchase_items;
CREATE POLICY "Members can view organization purchase items"
ON public.purchase_items
FOR SELECT
TO authenticated
USING (
    organization_id = public.get_user_organization_id()
    AND public.has_permission('purchases', 'view')
);

-- ------------------------------------------------------------
-- 3. Função que registra a compra
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.create_purchase(
    p_supplier_id uuid,
    p_items jsonb,
    p_purchase_date date DEFAULT current_date,
    p_installments integer DEFAULT 1,
    p_first_due_date date DEFAULT NULL,
    p_notes text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_user_id uuid := auth.uid();
    v_organization_id uuid;
    v_supplier_name text;
    v_purchase_id uuid;
    v_number integer;
    v_item jsonb;
    v_product_id uuid;
    v_quantity integer;
    v_unit_cost numeric(12, 2);
    v_total numeric(12, 2) := 0;
    v_payable_id uuid;
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Usuário não autenticado.';
    END IF;

    v_organization_id := public.get_user_organization_id();

    IF v_organization_id IS NULL THEN
        RAISE EXCEPTION 'Usuário sem empresa.';
    END IF;

    IF NOT public.has_permission('purchases', 'create') THEN
        RAISE EXCEPTION 'Você não tem permissão para registrar compras.';
    END IF;

    SELECT name INTO v_supplier_name
    FROM public.suppliers
    WHERE id = p_supplier_id
      AND organization_id = v_organization_id;

    IF v_supplier_name IS NULL THEN
        RAISE EXCEPTION 'Fornecedor não encontrado.';
    END IF;

    IF p_items IS NULL
       OR jsonb_typeof(p_items) <> 'array'
       OR jsonb_array_length(p_items) = 0 THEN
        RAISE EXCEPTION 'Adicione pelo menos um produto.';
    END IF;

    IF p_installments IS NULL OR p_installments < 1 OR p_installments > 120 THEN
        RAISE EXCEPTION 'O número de parcelas deve ser entre 1 e 120.';
    END IF;

    -- Número sequencial por empresa, sem repetir em compras simultâneas.
    PERFORM pg_advisory_xact_lock(hashtext('purchases:' || v_organization_id::text));

    SELECT COALESCE(MAX(number), 0) + 1 INTO v_number
    FROM public.purchases
    WHERE organization_id = v_organization_id;

    INSERT INTO public.purchases (
        organization_id, user_id, supplier_id, number,
        purchase_date, installments, notes
    )
    VALUES (
        v_organization_id, v_user_id, p_supplier_id, v_number,
        COALESCE(p_purchase_date, current_date), p_installments,
        NULLIF(trim(p_notes), '')
    )
    RETURNING id INTO v_purchase_id;

    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
        v_product_id := (v_item ->> 'product_id')::uuid;
        v_quantity := (v_item ->> 'quantity')::integer;
        v_unit_cost := round((v_item ->> 'unit_cost')::numeric, 2);

        IF v_quantity IS NULL OR v_quantity <= 0 THEN
            RAISE EXCEPTION 'A quantidade de cada produto deve ser maior que zero.';
        END IF;

        IF v_unit_cost IS NULL OR v_unit_cost < 0 THEN
            RAISE EXCEPTION 'O custo de cada produto não pode ser negativo.';
        END IF;

        UPDATE public.products
        SET stock = stock + v_quantity,
            cost_price = v_unit_cost,
            updated_at = now()
        WHERE id = v_product_id
          AND organization_id = v_organization_id;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'Produto não encontrado.';
        END IF;

        INSERT INTO public.purchase_items (
            organization_id, purchase_id, product_id,
            quantity, unit_cost, total
        )
        VALUES (
            v_organization_id, v_purchase_id, v_product_id,
            v_quantity, v_unit_cost, v_quantity * v_unit_cost
        );

        v_total := v_total + v_quantity * v_unit_cost;
    END LOOP;

    -- Compra com valor gera a conta a pagar (compra de custo zero, não).
    IF v_total > 0 THEN
        v_payable_id := public.create_payable_with_installments(
            'Compra #' || v_number || ' - ' || v_supplier_name,
            v_total,
            COALESCE(p_first_due_date, p_purchase_date, current_date),
            p_installments,
            NULL,
            NULLIF(trim(p_notes), '')
        );
    END IF;

    UPDATE public.purchases
    SET total = v_total,
        payable_id = v_payable_id
    WHERE id = v_purchase_id;

    RETURN jsonb_build_object(
        'purchase_id', v_purchase_id,
        'number', v_number,
        'total', v_total
    );
END;
$$;

REVOKE ALL ON FUNCTION public.create_purchase(uuid, jsonb, date, integer, date, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_purchase(uuid, jsonb, date, integer, date, text) TO authenticated;

-- ------------------------------------------------------------
-- 4. Histórico de alterações
-- ------------------------------------------------------------
DROP TRIGGER IF EXISTS audit_log ON public.purchases;
CREATE TRIGGER audit_log
AFTER INSERT OR UPDATE OR DELETE ON public.purchases
FOR EACH ROW EXECUTE FUNCTION public.write_audit_log();

COMMIT;
