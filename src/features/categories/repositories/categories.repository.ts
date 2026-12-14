import { throwIfError, UNIQUE_VIOLATION } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";

import type { CategoryInput } from "@/features/categories/categories.inputs";
import type { Category } from "@/features/categories/categories.types";

interface CategoryRow {
  id: string;
  name: string;
  type: string;
  parent_id: string | null;
  created_at: string;
  products: { count: number }[] | null;
}

const CATEGORY_SELECT = "id, name, type, parent_id, created_at, products(count)";

function mapCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    parentId: row.parent_id,
    productCount: row.products?.[0]?.count ?? 0,
    createdAt: row.created_at,
  };
}

/** Nome já usado no mesmo lugar (índice único do banco). */
function throwCategoryError(error: Parameters<typeof throwIfError>[0], message: string) {
  if (error?.code === UNIQUE_VIOLATION) throw new Error("Já existe uma categoria com esse nome neste lugar.");
  throwIfError(error, message);
}

export async function findCategoriesByType(organizationId: string, type: string): Promise<Category[]> {
  const { data, error } = await supabase
    .from("categories")
    .select(CATEGORY_SELECT)
    .eq("organization_id", organizationId)
    .eq("type", type)
    .order("name", { ascending: true });

  throwIfError(error, "Não foi possível carregar as categorias");
  return ((data ?? []) as unknown as CategoryRow[]).map(mapCategory);
}

export async function insertCategory(organizationId: string, type: string, input: CategoryInput): Promise<Category> {
  const { data, error } = await supabase
    .from("categories")
    .insert({ organization_id: organizationId, type, name: input.name.trim(), parent_id: input.parentId || null })
    .select(CATEGORY_SELECT)
    .single();

  throwCategoryError(error, "Não foi possível criar a categoria");
  return mapCategory(data as unknown as CategoryRow);
}

export async function updateCategory(organizationId: string, id: string, input: CategoryInput): Promise<void> {
  const { error } = await supabase
    .from("categories")
    .update({ name: input.name.trim(), parent_id: input.parentId || null })
    .eq("organization_id", organizationId)
    .eq("id", id);

  throwCategoryError(error, "Não foi possível salvar a categoria");
}

export async function deleteCategory(organizationId: string, id: string): Promise<void> {
  const { error } = await supabase.from("categories").delete().eq("organization_id", organizationId).eq("id", id);
  throwIfError(error, "Não foi possível excluir a categoria");
}
