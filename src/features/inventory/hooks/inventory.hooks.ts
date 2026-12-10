import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { adjustStock, getStockMovements } from "@/features/inventory/services/stock-movements.service";

import type { StockAdjustmentInput } from "@/features/inventory/inventory.types";

export const inventoryQueryKeys = {
  all: ["inventory"] as const,
  movements: (productId: string, page: number) => [...inventoryQueryKeys.all, "movements", productId, page] as const,
};

export function useStockMovementsQuery(productId: string, page: number, pageSize: number) {
  return useQuery({
    queryKey: inventoryQueryKeys.movements(productId, page),
    queryFn: () => getStockMovements(productId, page, pageSize),
    placeholderData: (previous) => previous,
  });
}

/** O ajuste muda produto, painel, PDV e histórico: atualiza tudo. */
export function useAdjustStockMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: StockAdjustmentInput) => adjustStock(input),
    onSuccess: () => queryClient.invalidateQueries(),
  });
}
