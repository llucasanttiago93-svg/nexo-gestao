-- ============================================================
-- 035_product_categories.sql
-- Categorias de produto completas (como no Bling):
--   * o usuário pode criar, renomear e excluir categorias
--     (antes só podia ler, e não havia onde cadastrar);
--   * subcategorias (ex.: Cabelo › Shampoos);
--   * nome único por empresa (antes era por usuário);
--   * categoria opcional no produto; excluir a categoria deixa
--     os produtos dela sem categoria, em vez de travar.
-- Também libera a leitura dos planos e da assinatura da empresa
-- (as políticas existiam, mas faltava a permissão na tabela).
-- ============================================================

BEGIN;

-- ------------------------------------------------------------
-- 1. Categorias: dono é a empresa; o usuário que criou é só registro
-- ------------------------------------------------------------
ALTER TABLE public.categories
    ALTER COLUMN organization_id SET DEFAULT public.get_user_organization_id(),
    ALTER COLUMN organization_id SET NOT NULL,
    ALTER COLUMN user_id SET DEFAULT auth.uid(),
    ALTER COLUMN user_id DROP NOT NULL;

-- Apagar o usuário não pode apagar as categorias da empresa.
ALTER TABLE public.categories DROP CONSTRAINT IF EXISTS categories_user_id_fkey;
ALTER TABLE public.categories
    ADD CONSTRAINT categories_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL;

-- Subcategoria: aponta para a categoria "pai". Não dá para excluir o pai
-- enquanto ele tiver subcategorias (o sistema avisa antes).
ALTER TABLE public.categories
    ADD COLUMN IF NOT EXISTS parent_id uuid REFERENCES public.categories(id) ON DELETE RESTRICT;

ALTER TABLE public.categories DROP CONSTRAINT IF EXISTS categories_parent_not_self;
ALTER TABLE public.categories
    ADD CONSTRAINT categories_parent_not_self CHECK (parent_id IS NULL OR parent_id <> id);

ALTER TABLE public.categories DROP CONSTRAINT IF EXISTS categories_name_not_blank;
ALTER TABLE public.categories
    ADD CONSTRAINT categories_name_not_blank CHECK (length(btrim(name)) BETWEEN 1 AND 80);

-- Nome único dentro da mesma empresa, tipo e categoria pai (sem diferenciar maiúsculas).
ALTER TABLE public.categories DROP CONSTRAINT IF EXISTS categories_unique_per_user;
DROP INDEX IF EXISTS public.categories_unique_name;
CREATE UNIQUE INDEX categories_unique_name
    ON public.categories (
        organization_id,
        type,
        coalesce(parent_id, '00000000-0000-0000-0000-000000000000'::uuid),
        lower(btrim(name))
    );

CREATE INDEX IF NOT EXISTS idx_categories_parent_id ON public.categories(parent_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.categories TO authenticated;

-- ------------------------------------------------------------
-- 2. Produto: categoria opcional
-- ------------------------------------------------------------
ALTER TABLE public.products ALTER COLUMN category_id DROP NOT NULL;

ALTER TABLE public.products DROP CONSTRAINT IF EXISTS products_category_id_fkey;
ALTER TABLE public.products
    ADD CONSTRAINT products_category_id_fkey
    FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE SET NULL;

-- ------------------------------------------------------------
-- 3. Planos e assinatura: leitura (as políticas já existem)
-- ------------------------------------------------------------
GRANT SELECT ON public.plans, public.modules, public.plan_modules, public.organization_subscriptions TO authenticated;

COMMIT;
