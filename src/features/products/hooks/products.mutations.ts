import { useMutation, useQueryClient } from "@tanstack/react-query";

import { productsQueryKeys } from "@/features/products/hooks/products.keys";
import {
  createProduct,
  deleteProduct,
  updateProduct,
} from "@/features/products/services/products.service";

import type { ProductFormData } from "@/features/products/products.schema";

function useInvalidateProducts() {
  const queryClient = useQueryClient();

  return async (productId?: string) => {
    await queryClient.invalidateQueries({ queryKey: productsQueryKeys.all });

    if (productId) {
      await queryClient.invalidateQueries({
        queryKey: productsQueryKeys.detail(productId),
      });
    }
  };
}

export function useCreateProductMutation() {
  const invalidate = useInvalidateProducts();

  return useMutation({
    mutationFn: (product: ProductFormData) => createProduct(product),
    onSuccess: () => invalidate(),
  });
}

export function useUpdateProductMutation() {
  const invalidate = useInvalidateProducts();

  return useMutation({
    mutationFn: ({
      productId,
      product,
    }: {
      productId: string;
      product: ProductFormData;
    }) => updateProduct(productId, product),

    onSuccess: (_, { productId }) => invalidate(productId),
  });
}

export function useDeleteProductMutation() {
  const invalidate = useInvalidateProducts();

  return useMutation({
    mutationFn: (productId: string) => deleteProduct(productId),
    onSuccess: (_, productId) => invalidate(productId),
  });
}
