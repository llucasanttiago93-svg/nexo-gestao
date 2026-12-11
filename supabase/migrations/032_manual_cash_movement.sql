-- ============================================================
-- 032_manual_cash_movement.sql
-- Lançamento avulso no caixa (usado pela conciliação bancária).
--
-- Quando o extrato do banco mostra uma entrada ou saída que ainda
-- não está no sistema (tarifa, rendimento, PIX recebido...), a
-- pessoa lança aqui. A função grava a movimentação e atualiza o
-- saldo da conta na mesma transação.
-- ============================================================

BEGIN;

CREATE OR REPLACE FUNCTION public.record_cash_movement(
    p_account_id uuid,
    p_type text,
    p_amount numeric,
    p_movement_date date,
    p_description text,
    p_category_id uuid DEFAULT NULL,
    p_notes text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_user_id uuid := auth.uid();
    v_organization_id uuid := public.get_user_organization_id();
    v_movement_id uuid;
    v_description text := nullif(trim(coalesce(p_description, '')), '');
BEGIN
    IF v_user_id IS NULL OR v_organization_id IS NULL THEN
        RAISE EXCEPTION 'Entre no sistema para lançar no caixa.';
    END IF;

    IF NOT public.has_permission('finance', 'create') THEN
        RAISE EXCEPTION 'Você não tem permissão para lançar no caixa.';
    END IF;

    IF p_type NOT IN ('income', 'expense') THEN
        RAISE EXCEPTION 'Escolha se é entrada ou saída.';
    END IF;

    IF p_amount IS NULL OR p_amount <= 0 THEN
        RAISE EXCEPTION 'O valor deve ser maior que zero.';
    END IF;

    IF p_movement_date IS NULL THEN
        RAISE EXCEPTION 'Informe a data do lançamento.';
    END IF;

    IF v_description IS NULL THEN
        RAISE EXCEPTION 'Informe uma descrição.';
    END IF;

    PERFORM 1
    FROM public.finance_accounts
    WHERE id = p_account_id
      AND organization_id = v_organization_id
      AND is_active = true
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Conta não encontrada.';
    END IF;

    IF p_category_id IS NOT NULL THEN
        PERFORM 1
        FROM public.finance_categories
        WHERE id = p_category_id
          AND organization_id = v_organization_id;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'Categoria não encontrada.';
        END IF;
    END IF;

    INSERT INTO public.cash_movements (
        user_id,
        organization_id,
        financial_account_id,
        type,
        description,
        amount,
        movement_date,
        category_id,
        status,
        notes
    )
    VALUES (
        v_user_id,
        v_organization_id,
        p_account_id,
        p_type,
        left(v_description, 200),
        round(p_amount, 2),
        p_movement_date,
        p_category_id,
        'completed',
        nullif(trim(coalesce(p_notes, '')), '')
    )
    RETURNING id INTO v_movement_id;

    UPDATE public.finance_accounts
    SET current_balance = current_balance
            + CASE WHEN p_type = 'income' THEN round(p_amount, 2) ELSE -round(p_amount, 2) END,
        updated_at = now()
    WHERE id = p_account_id;

    RETURN v_movement_id;
END;
$$;

REVOKE ALL ON FUNCTION public.record_cash_movement(uuid, text, numeric, date, text, uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_cash_movement(uuid, text, numeric, date, text, uuid, text) TO authenticated;

COMMIT;
