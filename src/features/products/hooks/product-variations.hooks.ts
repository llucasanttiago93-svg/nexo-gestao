import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { productsQueryKeys } from "@/features/products/hooks/products.keys";
import {
  createVariations,
  getVariations,
} from "@/features/products/services/product-variations.service";

import type { AttributeInput } from "@/features/products/products.variations";

export function useVariationsQuery(parentId: string | undefined) {
  return useQuery({
    queryKey: productsQueryKeys.variations(parentId ?? ""),
    queryFn: () => getVariations(parentId as string),
    enabled: Boolean(parentId),
  });
}

/** Cria as variações e atualiza produtos, PDV e pedidos (tudo que lista produtos). */
export function useCreateVariationsMutation(parentId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (inputs: AttributeInput[]) => createVariations(parentId, inputs),
    onSuccess: () => queryClient.invalidateQueries(),
  });
}
