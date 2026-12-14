import { useMutation } from "@tanstack/react-query";

import { queryClient } from "@/lib/queryClient";
import { posQueryKeys } from "@/features/pos/hooks/pos.keys";
import { finishPosSale } from "@/features/pos/services/pos.service";
import { closeSession, openSession, recordSessionMovement } from "@/features/pos/services/pos-session.service";

/** Uma venda mexe em pedidos, estoque, financeiro e painel: recarrega tudo. */
export function useFinishPosSaleMutation() {
  return useMutation({
    mutationFn: finishPosSale,
    onSuccess: () => queryClient.invalidateQueries(),
  });
}

const invalidatePos = () => queryClient.invalidateQueries({ queryKey: posQueryKeys.all });

export function useOpenSessionMutation() {
  return useMutation({ mutationFn: openSession, onSuccess: invalidatePos });
}

export function useSessionMovementMutation() {
  return useMutation({ mutationFn: recordSessionMovement, onSuccess: invalidatePos });
}

export function useCloseSessionMutation() {
  return useMutation({ mutationFn: closeSession, onSuccess: invalidatePos });
}
