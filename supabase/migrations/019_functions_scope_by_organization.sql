-- ============================================================
-- 019_functions_scope_by_organization.sql
-- As funções do banco passam a filtrar só pela EMPRESA.
--
-- Problema: as funções abaixo exigiam que o registro fosse da
-- empresa E do próprio usuário (and user_id = v_user_id). Assim, um
-- funcionário não conseguia, por exemplo, criar pedido com um cliente
-- cadastrado por outra pessoa, nem dar baixa numa conta lançada por
-- outro membro da equipe.
--
-- Como funciona: em vez de reescrever as funções do zero, esta
-- migração lê a definição ATUAL de cada função no banco, remove só o
-- filtro por usuário e recria a função. O resto do código continua
-- exatamente igual. Se sobrar algum filtro por usuário que não foi
-- reconhecido, a migração inteira é cancelada sem alterar nada.
--
-- O user_id continua sendo gravado nos registros (indica quem criou).
-- ============================================================

BEGIN;

-- ------------------------------------------------------------
-- 1. Remove "and user_id = v_user_id" das funções de negócio
-- ------------------------------------------------------------
DO $$
DECLARE
    v_function record;
    v_definition text;
    v_new_definition text;
BEGIN
    FOR v_function IN
        SELECT p.oid, p.proname
        FROM pg_proc p
        WHERE p.pronamespace = 'public'::regnamespace
          AND p.proname IN (
              'create_order_with_items',
              'create_receivable_from_order',
              'create_payable',
              'create_payable_with_installments',
              'get_or_create_default_finance_account',
              'pay_payable_installment',
              'pay_receivable_installment',
              'transfer_between_finance_accounts'
          )
    LOOP
        v_definition := pg_get_functiondef(v_function.oid);

        -- "where id = x and user_id = v_user_id and organization_id = y"
        v_new_definition := regexp_replace(
            v_definition, '\s+and\s+user_id\s*=\s*v_user_id', '', 'gi');

        -- "where user_id = v_user_id and organization_id = y"
        v_new_definition := regexp_replace(
            v_new_definition, 'where\s+user_id\s*=\s*v_user_id\s+and\s+', 'where ', 'gi');

        IF v_new_definition ~* 'user_id\s*=\s*v_user_id' THEN
            RAISE EXCEPTION
                'A função % ainda filtra por usuário depois da troca. Nada foi alterado.',
                v_function.proname;
        END IF;

        IF v_new_definition IS DISTINCT FROM v_definition THEN
            EXECUTE v_new_definition;
            RAISE NOTICE 'Função % agora filtra só pela empresa.', v_function.proname;
        ELSE
            RAISE NOTICE 'Função % já estava correta.', v_function.proname;
        END IF;
    END LOOP;
END $$;

-- ------------------------------------------------------------
-- 2. Categorias financeiras padrão: uma vez por EMPRESA
--
-- Antes o "on conflict (user_id, name, type)" evitava duplicar só
-- para o mesmo usuário; um segundo membro criaria tudo de novo.
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.create_default_finance_categories()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
declare
  v_user_id uuid;
  v_organization_id uuid;
  v_count integer := 0;
begin
  v_user_id := auth.uid();

  if v_user_id is null then
    raise exception 'Usuário não autenticado.';
  end if;

  v_organization_id := public.get_user_organization_id();

  if v_organization_id is null then
    raise exception 'Usuário não possui uma organização.';
  end if;

  insert into public.finance_categories (user_id, organization_id, name, type)
  select v_user_id, v_organization_id, defaults.name, defaults.type
  from (
    values
      ('Vendas', 'income'),
      ('Outras receitas', 'income'),
      ('Fornecedores', 'expense'),
      ('Marketing', 'expense'),
      ('Frete', 'expense'),
      ('Impostos', 'expense'),
      ('Operacional', 'expense'),
      ('Outras despesas', 'expense')
  ) as defaults(name, type)
  where not exists (
    select 1
    from public.finance_categories fc
    where fc.organization_id = v_organization_id
      and fc.name = defaults.name
      and fc.type = defaults.type
  )
  on conflict do nothing;

  get diagnostics v_count = row_count;

  return v_count;
end;
$function$;

COMMIT;

-- ------------------------------------------------------------
-- Conferência (rode depois, separado): deve voltar zero linhas.
--
-- SELECT p.proname
-- FROM pg_proc p
-- WHERE p.pronamespace = 'public'::regnamespace
--   AND pg_get_functiondef(p.oid) ~* 'user_id\s*=\s*v_user_id';
-- ------------------------------------------------------------
