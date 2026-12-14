import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getOrderReturns, registerOrderReturn } from "@/features/returns/services/returns.service";

export const returnsQueryKeys = {
  all: ["returns"] as const,
  byOrder: (orderId: string) => ["returns", "order", orderId] as const,
};

export function useOrderReturnsQuery(orderId: string) {
  return useQuery({ queryKey: returnsQueryKeys.byOrder(orderId), queryFn: () => getOrderReturns(orderId) });
}

/** Devolução mexe em estoque, financeiro, caixa e no pedido: atualiza tudo isso na tela. */
export function useRegisterReturnMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: registerOrderReturn,
    onSuccess: () => {
      for (const key of [returnsQueryKeys.all, ["orders"], ["products"], ["inventory"], ["finance"], ["pos"], ["dashboard"], ["reports"]]) {
        void queryClient.invalidateQueries({ queryKey: key });
      }
    },
  });
}
