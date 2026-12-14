import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { productsQueryKeys } from "@/features/products/hooks/products.keys";
import { getKitItems, saveKit } from "@/features/products/services/product-kit.service";

import type { KitItem } from "@/features/products/products.kit.rules";

export function useKitItemsQuery(kitId: string) {
  return useQuery({ queryKey: [...productsQueryKeys.all, "kit", kitId], queryFn: () => getKitItems(kitId) });
}

/** Salva a composição; o estoque do kit e as listas de produtos mudam junto. */
export function useSaveKitMutation(kitId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (items: KitItem[]) => saveKit(kitId, items),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: productsQueryKeys.all }),
  });
}
