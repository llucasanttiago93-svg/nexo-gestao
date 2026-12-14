import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { adjustStock, getStockMovements } from "@/features/inventory/services/stock-movements.service";

import {
  getStockHistory,
  getStockSummary,
  registerManualMovement,
} from "@/features/inventory/services/stock-overview.service";

import type {
  ManualMovementInput,
  StockAdjustmentInput,
  StockHistoryFilters,
} from "@/features/inventory/inventory.types";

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

export function useStockSummaryQuery() {
  return useQuery({
    queryKey: [...inventoryQueryKeys.all, "summary"] as const,
    queryFn: getStockSummary,
  });
}

export function useStockHistoryQuery(filters: StockHistoryFilters, page: number, pageSize: number) {
  return useQuery({
    queryKey: [...inventoryQueryKeys.all, "history", filters, page] as const,
    queryFn: () => getStockHistory(filters, page, pageSize),
    placeholderData: (previous) => previous,
  });
}

/** O lançamento muda produto, painel, PDV e histórico: atualiza tudo. */
export function useManualMovementMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: ManualMovementInput) => registerManualMovement(input),
    onSuccess: () => queryClient.invalidateQueries(),
  });
}
