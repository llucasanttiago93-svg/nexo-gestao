-- ============================================================
-- VERIFICAÇÃO COMPLETA DO BANCO: Nexo Gestão
--
-- Somente leitura: não cria, não altera e não apaga nada.
-- Como usar: Supabase > SQL Editor > New query > cole tudo > Run.
--
-- O resultado é uma tabela única:
--   🔴 PROBLEMA  → precisa corrigir
--   🟡 ATENÇÃO   → vale olhar, pode ser normal
--   🟢 OK        → tudo certo
--   ⚪ INFO      → só informação
-- Os problemas aparecem primeiro.
-- ============================================================

WITH
-- ------------------------------------------------------------
-- Tabelas que o sistema usa (tem_org = guarda dados de uma empresa)
-- ------------------------------------------------------------
tabelas_esperadas (tabela, tem_org) AS (
  VALUES
    ('organizations', false),
    ('organization_members', true),
    ('organization_invitations', true),
    ('profiles', false),
    ('roles', false),
    ('permissions', false),
    ('role_permissions', false),
    ('company_profiles', true),
    ('company_preferences', true),
    ('categories', true),
    ('customers', true),
    ('products', true),
    ('orders', true),
    ('order_items', true),
    ('transactions', true),
    ('finance_accounts', true),
    ('finance_categories', true),
    ('accounts_receivable', true),
    ('accounts_receivable_installments', true),
    ('accounts_payable', true),
    ('accounts_payable_installments', true),
    ('cash_movements', true)
),

tabelas AS (
  SELECT
    e.tabela,
    e.tem_org,
    c.oid,
    c.relrowsecurity AS rls_ligado,
    EXISTS (
      SELECT 1 FROM pg_attribute a
      WHERE a.attrelid = c.oid AND a.attname = 'organization_id' AND NOT a.attisdropped
    ) AS tem_coluna_org
  FROM tabelas_esperadas e
  LEFT JOIN pg_class c
    ON c.relname = e.tabela
   AND c.relnamespace = 'public'::regnamespace
   AND c.relkind IN ('r', 'p')
),

-- ------------------------------------------------------------
-- Funções do banco que o sistema chama
-- ------------------------------------------------------------
funcoes_esperadas (funcao) AS (
  VALUES
    ('get_user_organization_id'),
    ('has_permission'),
    ('handle_new_user_profile'),
    ('create_default_finance_categories'),
    ('create_order_with_items'),
    ('create_receivable_from_order'),
    ('create_payable_with_installments'),
    ('get_or_create_default_finance_account'),
    ('pay_receivable_installment'),
    ('pay_payable_installment'),
    ('transfer_between_finance_accounts'),
    ('accept_organization_invitation')
),

-- ------------------------------------------------------------
-- Contagens feitas por SQL dinâmico (só rodam se as tabelas existirem)
--   tipo 'zero'     → 🔴 se encontrar algo
--   tipo 'atencao'  → 🟡 se encontrar algo
--   tipo 'positivo' → 🔴 se NÃO encontrar nada
--   tipo 'info'     → só mostra o número
-- ------------------------------------------------------------
contagens (ordem, categoria, item, requer, tipo, descricao, sql) AS (
  -- 5. Registros sem empresa
  SELECT 5, '5. Registros sem empresa', t.tabela, ARRAY[t.tabela], 'zero',
         'registro(s) com organization_id vazio (ficam invisíveis ou vazam entre empresas)',
         format('SELECT count(*) AS n FROM public.%I WHERE organization_id IS NULL', t.tabela)
  FROM tabelas t
  WHERE t.tem_org AND t.oid IS NOT NULL AND t.tem_coluna_org

  UNION ALL
  -- 6. Registros apontando para empresa que não existe
  SELECT 6, '6. Registros de empresa inexistente', t.tabela, ARRAY[t.tabela, 'organizations'], 'zero',
         'registro(s) ligados a uma organização que não existe',
         format(
           'SELECT count(*) AS n FROM public.%I x WHERE x.organization_id IS NOT NULL
              AND NOT EXISTS (SELECT 1 FROM public.organizations o WHERE o.id = x.organization_id)',
           t.tabela)
  FROM tabelas t
  WHERE t.tem_org AND t.oid IS NOT NULL AND t.tem_coluna_org

  UNION ALL
  -- 7. Usuários e empresas
  SELECT * FROM (VALUES
    (7, '7. Usuários e empresas', 'Empresas cadastradas', ARRAY['organizations'], 'positivo',
     'empresa(s)',
     $q$SELECT count(*) AS n FROM public.organizations$q$),
    (7, '7. Usuários e empresas', 'Usuários sem empresa', ARRAY['organization_members'], 'atencao',
     'usuário(s) sem vínculo com empresa (não conseguem usar o sistema)',
     $q$SELECT count(*) AS n FROM auth.users u
        WHERE NOT EXISTS (SELECT 1 FROM public.organization_members m WHERE m.user_id = u.id)$q$),
    (7, '7. Usuários e empresas', 'Usuários em mais de uma empresa', ARRAY['organization_members'], 'atencao',
     'usuário(s) em várias empresas (o sistema usa sempre a primeira)',
     $q$SELECT count(*) AS n FROM (
          SELECT user_id FROM public.organization_members GROUP BY user_id HAVING count(*) > 1) d$q$),
    (7, '7. Usuários e empresas', 'Empresas sem nenhum membro', ARRAY['organizations', 'organization_members'], 'atencao',
     'empresa(s) sem nenhum usuário',
     $q$SELECT count(*) AS n FROM public.organizations o
        WHERE NOT EXISTS (SELECT 1 FROM public.organization_members m WHERE m.organization_id = o.id)$q$),
    (7, '7. Usuários e empresas', 'Usuários sem perfil (profiles)', ARRAY['profiles'], 'atencao',
     'usuário(s) sem linha em profiles',
     $q$SELECT count(*) AS n FROM auth.users u
        WHERE NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = u.id)$q$),

    -- 8. Papéis e permissões
    (8, '8. Papéis e permissões', 'Papéis (roles)', ARRAY['roles'], 'positivo',
     'papel(éis) cadastrados',
     $q$SELECT count(*) AS n FROM public.roles$q$),
    (8, '8. Papéis e permissões', 'Permissões', ARRAY['permissions'], 'positivo',
     'permissão(ões) cadastradas',
     $q$SELECT count(*) AS n FROM public.permissions$q$),
    (8, '8. Papéis e permissões', 'Permissões ligadas a papéis', ARRAY['role_permissions'], 'positivo',
     'ligação(ões) papel → permissão',
     $q$SELECT count(*) AS n FROM public.role_permissions$q$),

    -- 9. Dados misturados entre empresas
    (9, '9. Dados misturados entre empresas', 'Itens de pedido × pedido',
     ARRAY['order_items.organization_id', 'orders.organization_id'], 'zero',
     'item(ns) com empresa diferente do pedido',
     $q$SELECT count(*) AS n FROM public.order_items i JOIN public.orders o ON o.id = i.order_id
        WHERE i.organization_id IS DISTINCT FROM o.organization_id$q$),
    (9, '9. Dados misturados entre empresas', 'Parcelas a receber × conta',
     ARRAY['accounts_receivable_installments.organization_id', 'accounts_receivable.organization_id'], 'zero',
     'parcela(s) com empresa diferente da conta a receber',
     $q$SELECT count(*) AS n FROM public.accounts_receivable_installments i
        JOIN public.accounts_receivable r ON r.id = i.receivable_id
        WHERE i.organization_id IS DISTINCT FROM r.organization_id$q$),
    (9, '9. Dados misturados entre empresas', 'Parcelas a pagar × conta',
     ARRAY['accounts_payable_installments.organization_id', 'accounts_payable.organization_id'], 'zero',
     'parcela(s) com empresa diferente da conta a pagar',
     $q$SELECT count(*) AS n FROM public.accounts_payable_installments i
        JOIN public.accounts_payable p ON p.id = i.payable_id
        WHERE i.organization_id IS DISTINCT FROM p.organization_id$q$),
    (9, '9. Dados misturados entre empresas', 'Movimentações × conta financeira',
     ARRAY['cash_movements.organization_id', 'finance_accounts.organization_id', 'cash_movements.financial_account_id'], 'zero',
     'movimentação(ões) em conta financeira de outra empresa',
     $q$SELECT count(*) AS n FROM public.cash_movements m
        JOIN public.finance_accounts a ON a.id = m.financial_account_id
        WHERE m.organization_id IS DISTINCT FROM a.organization_id$q$),
    (9, '9. Dados misturados entre empresas', 'Pedidos × cliente',
     ARRAY['orders.organization_id', 'customers.organization_id'], 'zero',
     'pedido(s) com cliente de outra empresa',
     $q$SELECT count(*) AS n FROM public.orders o JOIN public.customers c ON c.id = o.customer_id
        WHERE o.organization_id IS DISTINCT FROM c.organization_id$q$),

    -- 10. Consistência financeira e de estoque
    (10, '10. Consistência dos dados', 'Parcelas a receber pagas a mais',
     ARRAY['accounts_receivable_installments'], 'zero',
     'parcela(s) com valor pago maior que o valor da parcela',
     $q$SELECT count(*) AS n FROM public.accounts_receivable_installments
        WHERE paid_amount > amount + 0.009$q$),
    (10, '10. Consistência dos dados', 'Parcelas a pagar pagas a mais',
     ARRAY['accounts_payable_installments'], 'zero',
     'parcela(s) com valor pago maior que o valor da parcela',
     $q$SELECT count(*) AS n FROM public.accounts_payable_installments
        WHERE paid_amount > amount + 0.009$q$),
    (10, '10. Consistência dos dados', 'Parcelas a receber sem conta',
     ARRAY['accounts_receivable_installments', 'accounts_receivable'], 'zero',
     'parcela(s) cuja conta a receber não existe mais',
     $q$SELECT count(*) AS n FROM public.accounts_receivable_installments i
        WHERE NOT EXISTS (SELECT 1 FROM public.accounts_receivable r WHERE r.id = i.receivable_id)$q$),
    (10, '10. Consistência dos dados', 'Parcelas a pagar sem conta',
     ARRAY['accounts_payable_installments', 'accounts_payable'], 'zero',
     'parcela(s) cuja conta a pagar não existe mais',
     $q$SELECT count(*) AS n FROM public.accounts_payable_installments i
        WHERE NOT EXISTS (SELECT 1 FROM public.accounts_payable p WHERE p.id = i.payable_id)$q$),
    (10, '10. Consistência dos dados', 'Contas a receber "pagas" com saldo',
     ARRAY['accounts_receivable', 'accounts_receivable_installments'], 'atencao',
     'conta(s) marcadas como pagas, mas com parcela em aberto',
     $q$SELECT count(*) AS n FROM public.accounts_receivable r
        WHERE r.status = 'paid' AND EXISTS (
          SELECT 1 FROM public.accounts_receivable_installments i
          WHERE i.receivable_id = r.id AND i.paid_amount < i.amount - 0.009)$q$),
    (10, '10. Consistência dos dados', 'Contas a pagar "pagas" com saldo',
     ARRAY['accounts_payable', 'accounts_payable_installments'], 'atencao',
     'conta(s) marcadas como pagas, mas com parcela em aberto',
     $q$SELECT count(*) AS n FROM public.accounts_payable p
        WHERE p.status = 'paid' AND EXISTS (
          SELECT 1 FROM public.accounts_payable_installments i
          WHERE i.payable_id = p.id AND i.paid_amount < i.amount - 0.009)$q$),
    (10, '10. Consistência dos dados', 'Produtos com estoque negativo',
     ARRAY['products'], 'atencao',
     'produto(s) com estoque abaixo de zero',
     $q$SELECT count(*) AS n FROM public.products WHERE stock < 0$q$),
    (10, '10. Consistência dos dados', 'Pedidos sem itens',
     ARRAY['orders', 'order_items'], 'atencao',
     'pedido(s) sem nenhum item',
     $q$SELECT count(*) AS n FROM public.orders o
        WHERE NOT EXISTS (SELECT 1 FROM public.order_items i WHERE i.order_id = o.id)$q$),

    -- 11. Configurações da empresa
    (11, '11. Configurações da empresa', 'Perfis da empresa duplicados',
     ARRAY['company_profiles.organization_id'], 'atencao',
     'empresa(s) com mais de um perfil cadastrado',
     $q$SELECT count(*) AS n FROM (
          SELECT organization_id FROM public.company_profiles
          GROUP BY organization_id HAVING count(*) > 1) d$q$),
    (11, '11. Configurações da empresa', 'Preferências duplicadas',
     ARRAY['company_preferences.organization_id'], 'atencao',
     'empresa(s) com mais de uma linha de preferências',
     $q$SELECT count(*) AS n FROM (
          SELECT organization_id FROM public.company_preferences
          GROUP BY organization_id HAVING count(*) > 1) d$q$)
  ) AS v(ordem, categoria, item, requer, tipo, descricao, sql)
),

contagens_executadas AS (
  SELECT
    c.*,
    CASE
      -- requer: 'tabela' ou 'tabela.coluna'; só executa se tudo existir
      WHEN (
        SELECT bool_and(
          CASE WHEN position('.' IN r) > 0 THEN EXISTS (
                 SELECT 1 FROM pg_attribute a
                 WHERE a.attrelid = to_regclass('public.' || split_part(r, '.', 1))
                   AND a.attname = split_part(r, '.', 2)
                   AND NOT a.attisdropped)
               ELSE to_regclass('public.' || r) IS NOT NULL
          END)
        FROM unnest(c.requer) r
      )
      THEN (xpath('/row/n/text()', query_to_xml(c.sql, false, true, '')))[1]::text::bigint
    END AS n
  FROM contagens c
),

-- ------------------------------------------------------------
-- Todas as verificações
-- ------------------------------------------------------------
verificacoes (ordem, categoria, item, status, detalhe) AS (
  -- 1. Tabelas existem
  SELECT 1, '1. Tabelas', t.tabela,
         CASE WHEN t.oid IS NULL THEN 'PROBLEMA' ELSE 'OK' END,
         CASE WHEN t.oid IS NULL THEN 'Tabela não existe' ELSE 'Existe' END
  FROM tabelas t

  UNION ALL
  -- 2. RLS ligado
  SELECT 2, '2. Proteção entre empresas (RLS)', t.tabela,
         CASE WHEN t.rls_ligado THEN 'OK' ELSE 'PROBLEMA' END,
         CASE WHEN t.rls_ligado THEN 'RLS ligado'
              ELSE 'RLS DESLIGADO: qualquer usuário logado lê e altera esta tabela' END
  FROM tabelas t
  WHERE t.oid IS NOT NULL

  UNION ALL
  -- 3. Regras de acesso (policies)
  SELECT 3, '3. Regras de acesso (policies)', t.tabela,
         CASE WHEN count(p.policyname) = 0 THEN 'PROBLEMA' ELSE 'OK' END,
         CASE WHEN count(p.policyname) = 0
              THEN 'Nenhuma regra: com RLS ligado, ninguém acessa pela API'
              ELSE count(p.policyname) || ' regra(s): ' || string_agg(p.cmd::text, ', ' ORDER BY p.cmd) END
  FROM tabelas t
  LEFT JOIN pg_policies p ON p.schemaname = 'public' AND p.tablename = t.tabela
  WHERE t.oid IS NOT NULL
  GROUP BY t.tabela

  UNION ALL
  -- 3b. Regras que não olham empresa nem usuário (liberam tudo)
  SELECT 3, '3. Regras de acesso (policies)', p.tablename || ' → ' || p.policyname,
         CASE WHEN p.tablename IN ('roles', 'permissions', 'role_permissions', 'plans', 'plan_modules', 'modules') THEN 'INFO' ELSE 'ATENÇÃO' END,
         'Regra não filtra por empresa nem por usuário: ' || coalesce(p.qual, p.with_check, '(vazia)')
  FROM pg_policies p
  WHERE p.schemaname = 'public'
    AND coalesce(p.qual, '') !~* '(organization|auth\.uid|has_permission)'
    AND coalesce(p.with_check, '') !~* '(organization|auth\.uid|has_permission)'

  UNION ALL
  -- 4. Coluna organization_id nas tabelas de empresa
  SELECT 4, '4. Coluna organization_id', t.tabela,
         CASE WHEN t.tem_coluna_org THEN 'OK' ELSE 'PROBLEMA' END,
         CASE WHEN t.tem_coluna_org THEN 'Tem a coluna'
              ELSE 'Sem organization_id: os dados não ficam separados por empresa' END
  FROM tabelas t
  WHERE t.tem_org AND t.oid IS NOT NULL

  UNION ALL
  -- 5 a 11. Contagens
  SELECT c.ordem, c.categoria, c.item,
         CASE
           WHEN c.n IS NULL THEN 'ATENÇÃO'
           WHEN c.tipo = 'info' THEN 'INFO'
           WHEN c.tipo = 'positivo' THEN CASE WHEN c.n > 0 THEN 'OK' ELSE 'PROBLEMA' END
           WHEN c.n = 0 THEN 'OK'
           WHEN c.tipo = 'zero' THEN 'PROBLEMA'
           ELSE 'ATENÇÃO'
         END,
         CASE WHEN c.n IS NULL THEN 'Não verificado: tabela ou coluna necessária não existe'
              ELSE c.n || ' ' || c.descricao END
  FROM contagens_executadas c

  UNION ALL
  -- 12. Funções do banco existem
  SELECT 12, '12. Funções do banco', f.funcao,
         CASE WHEN p.oid IS NULL THEN 'PROBLEMA' ELSE 'OK' END,
         CASE WHEN p.oid IS NULL THEN 'Função não existe: a tela que usa vai dar erro'
              WHEN p.prosecdef THEN 'Existe (SECURITY DEFINER: roda sem RLS, precisa validar a empresa)'
              ELSE 'Existe' END
  FROM funcoes_esperadas f
  LEFT JOIN LATERAL (
    SELECT p.oid, p.prosecdef FROM pg_proc p
    WHERE p.proname = f.funcao AND p.pronamespace = 'public'::regnamespace
    LIMIT 1
  ) p ON true

  UNION ALL
  -- 13. Funções SECURITY DEFINER sem search_path fixo (brecha conhecida)
  SELECT 13, '13. Segurança das funções', p.proname,
         CASE WHEN EXISTS (SELECT 1 FROM unnest(p.proconfig) c WHERE c LIKE 'search_path=%')
              THEN 'OK' ELSE 'ATENÇÃO' END,
         CASE WHEN EXISTS (SELECT 1 FROM unnest(p.proconfig) c WHERE c LIKE 'search_path=%')
              THEN 'SECURITY DEFINER com search_path fixo'
              ELSE 'SECURITY DEFINER sem "SET search_path": recomendado fixar' END
  FROM pg_proc p
  WHERE p.pronamespace = 'public'::regnamespace AND p.prosecdef

  UNION ALL
  -- 14. Gatilho que cria o perfil ao cadastrar usuário
  SELECT 14, '14. Gatilhos', 'Criar perfil ao cadastrar usuário',
         CASE WHEN count(*) > 0 THEN 'OK' ELSE 'ATENÇÃO' END,
         CASE WHEN count(*) > 0 THEN string_agg(tg.tgname, ', ')
              ELSE 'Nenhum gatilho em auth.users: novos usuários podem ficar sem perfil/empresa' END
  FROM pg_trigger tg
  WHERE tg.tgrelid = 'auth.users'::regclass AND NOT tg.tgisinternal

  UNION ALL
  -- 15. Migrações novas já aplicadas?
  SELECT 15, '15. Migrações', m.item,
         CASE WHEN m.aplicada THEN 'OK' ELSE 'ATENÇÃO' END,
         CASE WHEN m.aplicada THEN 'Aplicada' ELSE 'Pendente: rode ' || m.arquivo || ' no SQL Editor' END
  FROM (
    SELECT '019 Funções filtram só pela empresa' AS item,
           '019_functions_scope_by_organization.sql' AS arquivo,
           NOT EXISTS (
             SELECT 1 FROM pg_proc p
             WHERE p.pronamespace = 'public'::regnamespace
               AND p.proname IN ('create_order_with_items', 'pay_receivable_installment', 'pay_payable_installment')
               AND pg_get_functiondef(p.oid) ~* 'user_id\s*=\s*v_user_id'
           ) AS aplicada
    UNION ALL
    SELECT '020 Planos e assinaturas', '020_plans_and_subscriptions.sql',
           to_regclass('public.organization_subscriptions') IS NOT NULL
    UNION ALL
    SELECT '021 Limites do plano', '021_plan_limits.sql',
           EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'enforce_products_plan_limit')
    UNION ALL
    SELECT '022 Histórico de alterações', '022_audit_log.sql',
           to_regclass('public.audit_logs') IS NOT NULL
    UNION ALL
    SELECT '023 PDV (frente de caixa)', '023_pos_sale.sql',
           EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'create_pos_sale' AND pronamespace = 'public'::regnamespace)
    UNION ALL
    SELECT '024 Fornecedores', '024_suppliers.sql',
           to_regclass('public.suppliers') IS NOT NULL
    UNION ALL
    SELECT '025 Compras', '025_purchases.sql',
           EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'create_purchase' AND pronamespace = 'public'::regnamespace)
    UNION ALL
    SELECT '026 Variações de produto', '026_product_variations.sql',
           EXISTS (SELECT 1 FROM information_schema.columns
                   WHERE table_schema = 'public' AND table_name = 'products' AND column_name = 'parent_id')
    UNION ALL
    SELECT '027 Histórico de estoque', '027_stock_movements.sql',
           to_regclass('public.stock_movements') IS NOT NULL
    UNION ALL
    SELECT '028 Registro de erros', '028_app_errors.sql',
           EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'log_app_error' AND pronamespace = 'public'::regnamespace)
    UNION ALL
    SELECT '029 Código de barras e dados fiscais', '029_product_fiscal_fields.sql',
           EXISTS (SELECT 1 FROM information_schema.columns
                   WHERE table_schema = 'public' AND table_name = 'products' AND column_name = 'ncm')
    UNION ALL
    SELECT '030 Nota fiscal', '030_fiscal.sql',
           to_regclass('public.fiscal_provider_credentials') IS NOT NULL
           AND to_regclass('public.fiscal_document_corrections') IS NOT NULL
    UNION ALL
    SELECT '031 Orçamentos', '031_quotes.sql',
           to_regclass('public.quotes') IS NOT NULL
    UNION ALL
    SELECT '032 Lançamento avulso no caixa', '032_manual_cash_movement.sql',
           to_regprocedure('public.record_cash_movement(uuid, text, numeric, date, text, uuid, text)') IS NOT NULL
    UNION ALL
    SELECT '033 Chave PIX da empresa', '033_pix_key.sql',
           EXISTS (SELECT 1 FROM information_schema.columns
                   WHERE table_schema = 'public' AND table_name = 'company_profiles' AND column_name = 'pix_key')
  ) m
)

SELECT
  CASE status
    WHEN 'PROBLEMA' THEN '🔴 PROBLEMA'
    WHEN 'ATENÇÃO'  THEN '🟡 ATENÇÃO'
    WHEN 'OK'       THEN '🟢 OK'
    ELSE '⚪ INFO'
  END AS status,
  categoria,
  item,
  detalhe
FROM verificacoes
ORDER BY
  CASE status WHEN 'PROBLEMA' THEN 1 WHEN 'ATENÇÃO' THEN 2 WHEN 'INFO' THEN 3 ELSE 4 END,
  ordem,
  item;
