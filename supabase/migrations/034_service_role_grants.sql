-- ============================================================
-- 034_service_role_grants.sql
-- As Edge Functions (nota fiscal e convites) usam a chave de serviço
-- (papel service_role). Este projeto do Supabase não dá acesso automático
-- às tabelas novas, então o service_role não conseguia ler nem gravar:
-- "Conectar" o provedor de nota falhava ao ler fiscal_settings.
-- Libera o acesso nas tabelas atuais e nas que forem criadas depois.
-- O service_role já ignora o RLS; ele nunca é usado no navegador.
-- ============================================================

BEGIN;

GRANT USAGE ON SCHEMA public TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO service_role;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
    GRANT USAGE, SELECT ON SEQUENCES TO service_role;

COMMIT;
