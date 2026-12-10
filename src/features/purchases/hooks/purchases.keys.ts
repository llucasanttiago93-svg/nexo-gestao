import type { GetPurchasesParams } from "@/features/purchases/purchases.types";

export const purchasesQueryKeys = {
  all: ["purchases"] as const,

  list: (filters?: GetPurchasesParams) =>
    [...purchasesQueryKeys.all, "list", filters ?? {}] as const,

  detail: (id: string) =>
    [...purchasesQueryKeys.all, "detail", id] as const,
};
