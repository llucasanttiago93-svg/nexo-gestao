import { useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query";

import { financeQueryKeys } from "@/features/finance/hooks/finance.keys";
import {
  createPayable,
  payPayableInstallment,
} from "@/features/finance/services/finance.payables.service";
import {
  createReceivableFromOrder,
  payReceivableInstallment,
} from "@/features/finance/services/finance.receivables.service";

import type {
  CreatePayableInput,
  CreateReceivableFromOrderInput,
  PayInstallmentInput,
} from "@/features/finance/finance.inputs";

function useInvalidate(keys: QueryKey[]) {
  const queryClient = useQueryClient();

  return () => {
    for (const queryKey of keys) {
      queryClient.invalidateQueries({ queryKey });
    }
  };
}

/** Um pagamento mexe em contas, caixa, resumo e no painel inicial. */
function afterPaymentKeys(titlesKey: QueryKey): QueryKey[] {
  return [
    titlesKey,
    financeQueryKeys.accounts(),
    financeQueryKeys.cashMovements(),
    financeQueryKeys.summary(),
    financeQueryKeys.all,
    ["dashboard"],
  ];
}

export function useCreateReceivableFromOrderMutation() {
  const invalidate = useInvalidate([financeQueryKeys.receivables(), financeQueryKeys.summary()]);

  return useMutation({
    mutationFn: (input: CreateReceivableFromOrderInput) => createReceivableFromOrder(input),
    onSuccess: invalidate,
  });
}

export function usePayReceivableInstallmentMutation() {
  const invalidate = useInvalidate(afterPaymentKeys(financeQueryKeys.receivables()));

  return useMutation({
    mutationFn: (input: PayInstallmentInput) => payReceivableInstallment(input),
    onSuccess: invalidate,
  });
}

export function useCreatePayableMutation() {
  const invalidate = useInvalidate([financeQueryKeys.payables(), financeQueryKeys.summary()]);

  return useMutation({
    mutationFn: (input: CreatePayableInput) => createPayable(input),
    onSuccess: invalidate,
  });
}

export function usePayPayableInstallmentMutation() {
  const invalidate = useInvalidate(afterPaymentKeys(financeQueryKeys.payables()));

  return useMutation({
    mutationFn: (input: PayInstallmentInput) => payPayableInstallment(input),
    onSuccess: invalidate,
  });
}
