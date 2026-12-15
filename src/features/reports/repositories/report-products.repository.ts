import { fetchByIds } from "@/lib/fetch-all";
import { supabase } from "@/lib/supabase";

export interface ProductCostRow {
  id: string;
  cost_price: number | string | null;
}

export interface ProductCategoryRow {
  id: string;
  categoryId: string | null;
  categoryName: string | null;
}

interface ProductCategoryJoinRow {
  id: string;
  category_id: string | null;
  categories: { id: string; name: string } | { id: string; name: string }[] | null;
}

export async function findProductCosts(productIds: string[]): Promise<ProductCostRow[]> {
  const { data, error } = await fetchByIds(productIds, (chunk, from, to) =>
    supabase.from("products").select("id, cost_price").in("id", chunk).order("id").range(from, to),
  );

  if (error) throw error;

  return data as ProductCostRow[];
}

/** Categoria de cada produto (o join pode voltar como objeto ou lista). */
export async function findProductCategories(productIds: string[]): Promise<ProductCategoryRow[]> {
  const { data, error } = await fetchByIds(productIds, (chunk, from, to) =>
    supabase
      .from("products")
      .select("id, category_id, categories (id, name)")
      .in("id", chunk)
      .order("id")
      .range(from, to),
  );

  if (error) throw error;

  return (data as ProductCategoryJoinRow[]).map((product) => {
    const category = Array.isArray(product.categories) ? product.categories[0] : product.categories;
    return { id: product.id, categoryId: product.category_id, categoryName: category?.name ?? null };
  });
}
