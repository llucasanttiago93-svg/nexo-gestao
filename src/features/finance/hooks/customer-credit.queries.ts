import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { financeQueryKeys } from "@/features/finance/hooks/finance.keys";
import {
  addCustomerCredit,
  applyCustomerCredit,
  getCustomerCreditInfo,
  receiveCustomerPayment,
} from "@/features/finance/services/finance.credit.service";

export function useCustomerCreditQuery(customerId: string | undefined) {
  return useQuery({
    queryKey: financeQueryKeys.customerCredit(customerId ?? ""),
    queryFn: () => getCustomerCreditInfo(customerId as string),
    enabled: Boolean(customerId),
  });
}

/** Recebimento, uso e lançamento de crédito mexem em tudo do financeiro, nos pedidos e no PDV. */
function useInvalidateAfterCredit() {
  const queryClient = useQueryClient();
  return () => {
    for (const queryKey of [financeQueryKeys.all, ["orders"], ["pos"], ["dashboard"]]) {
      void queryClient.invalidateQueries({ queryKey });
    }
  };
}

export function useReceiveCustomerPaymentMutation() {
  return useMutation({ mutationFn: receiveCustomerPayment, onSuccess: useInvalidateAfterCredit() });
}

export function useApplyCustomerCreditMutation() {
  return useMutation({
    mutationFn: (input: { customerId: string; receivableId?: string | null }) => applyCustomerCredit(input.customerId, input.receivableId ?? null),
    onSuccess: useInvalidateAfterCredit(),
  });
}

export function useAddCustomerCreditMutation() {
  return useMutation({
    mutationFn: (input: { customerId: string; amount: number; description: string }) => addCustomerCredit(input.customerId, input.amount, input.description),
    onSuccess: useInvalidateAfterCredit(),
  });
}
