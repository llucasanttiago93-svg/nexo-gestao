import { useQuery } from "@tanstack/react-query";

import { purchasesQueryKeys } from "@/features/purchases/hooks/purchases.keys";
import { getPurchase, getPurchases } from "@/features/purchases/services/purchases.service";

import type { GetPurchasesParams } from "@/features/purchases/purchases.types";

export function usePurchasesQuery(params: GetPurchasesParams = {}) {
  return useQuery({
    queryKey: purchasesQueryKeys.list(params),
    queryFn: () => getPurchases(params),
    placeholderData: (previousData) => previousData,
  });
}

export function usePurchaseQuery(id: string | undefined) {
  return useQuery({
    queryKey: purchasesQueryKeys.detail(id ?? ""),
    queryFn: () => getPurchase(id as string),
    enabled: Boolean(id),
  });
}
