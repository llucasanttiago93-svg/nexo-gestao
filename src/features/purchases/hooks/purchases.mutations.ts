import { useMutation } from "@tanstack/react-query";

import { queryClient } from "@/lib/queryClient";

import { registerPurchase } from "@/features/purchases/services/purchases.service";

import type { CreatePurchaseInput } from "@/features/purchases/purchases.types";

/** A compra mexe em estoque, custo, contas a pagar e painel: atualiza tudo. */
export function useCreatePurchaseMutation() {
  return useMutation({
    mutationFn: (input: CreatePurchaseInput) => registerPurchase(input),
    onSuccess: () => queryClient.invalidateQueries(),
  });
}
