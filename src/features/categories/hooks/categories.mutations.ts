import { useMutation } from "@tanstack/react-query";

import { queryClient } from "@/lib/queryClient";

import { categoriesQueryKeys } from "@/features/categories/hooks/categories.keys";
import { productsQueryKeys } from "@/features/products/hooks/products.keys";
import {
  createProductCategory,
  deleteProductCategory,
  updateProductCategory,
} from "@/features/categories/services/categories.service";

import type { CategoryInput } from "@/features/categories/categories.inputs";

/** A lista de produtos mostra o nome da categoria: recarrega as duas. */
const invalidate = () =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: categoriesQueryKeys.all }),
    queryClient.invalidateQueries({ queryKey: productsQueryKeys.all }),
  ]);

export function useCreateCategoryMutation() {
  return useMutation({ mutationFn: createProductCategory, onSuccess: invalidate });
}

export function useUpdateCategoryMutation() {
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: CategoryInput }) => updateProductCategory(id, input),
    onSuccess: invalidate,
  });
}

export function useDeleteCategoryMutation() {
  return useMutation({ mutationFn: deleteProductCategory, onSuccess: invalidate });
}
