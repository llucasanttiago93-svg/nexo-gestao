-- ============================================================
-- 018_company_settings_per_organization.sql
-- Perfil e preferências da empresa passam a ser UM por empresa,
-- e não um por usuário.
--
-- Antes: UNIQUE (user_id) → cada membro da equipe tinha a própria
-- "empresa" nas Configurações, e um funcionário via tudo vazio.
-- Depois: UNIQUE (organization_id) → todos da empresa veem e editam
-- os mesmos dados. user_id passa a indicar quem salvou por último.
--
-- Seguro rodar: a auditoria confirmou que não há duas linhas da
-- mesma empresa. Se houvesse, o ADD CONSTRAINT falharia sem alterar
-- nada (a transação inteira é desfeita).
-- ============================================================

BEGIN;

ALTER TABLE public.company_profiles
  DROP CONSTRAINT IF EXISTS company_profiles_user_id_unique;

ALTER TABLE public.company_profiles
  ADD CONSTRAINT company_profiles_organization_id_unique UNIQUE (organization_id);

ALTER TABLE public.company_preferences
  DROP CONSTRAINT IF EXISTS company_preferences_user_id_key;

ALTER TABLE public.company_preferences
  ADD CONSTRAINT company_preferences_organization_id_unique UNIQUE (organization_id);

COMMIT;
