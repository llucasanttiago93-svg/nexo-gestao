import { useMutation } from "@tanstack/react-query";

import { queryClient } from "@/lib/queryClient";
import { finishPosSale } from "@/features/pos/services/pos.service";

/** Uma venda mexe em pedidos, estoque, financeiro e painel: recarrega tudo. */
export function useFinishPosSaleMutation() {
  return useMutation({
    mutationFn: finishPosSale,
    onSuccess: () => queryClient.invalidateQueries(),
  });
}
