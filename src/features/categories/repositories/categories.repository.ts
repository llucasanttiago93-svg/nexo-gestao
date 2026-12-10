import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";

import type { Category } from "@/features/categories/categories.types";

interface CategoryRow {
  id: string;
  name: string;
  type: string;
  created_at: string;
}

function mapCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    createdAt: row.created_at,
  };
}

export async function findCategoriesByType(
  organizationId: string,
  type: string,
): Promise<Category[]> {
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, type, created_at")
    .eq("organization_id", organizationId)
    .eq("type", type)
    .order("name", { ascending: true });

  throwIfError(error, "Não foi possível carregar as categorias");

  return ((data ?? []) as CategoryRow[]).map(mapCategory);
}
