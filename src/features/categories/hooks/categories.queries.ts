import { useQuery } from "@tanstack/react-query";

import { buildCategoryOptions } from "@/features/categories/categories.rules";
import { categoriesQueryKeys } from "@/features/categories/hooks/categories.keys";
import { getProductCategories } from "@/features/categories/services/categories.service";

export function useProductCategoriesQuery() {
  return useQuery({
    queryKey: categoriesQueryKeys.products(),
    queryFn: getProductCategories,
  });
}

/** Categorias de produto já na ordem da árvore, com o nome completo ("Cabelo › Shampoos"). */
export function useProductCategoryOptions() {
  const query = useProductCategoriesQuery();
  return { ...query, categories: query.data ?? [], options: buildCategoryOptions(query.data ?? []) };
}
