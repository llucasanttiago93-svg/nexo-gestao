import { useMutation, useQueryClient } from "@tanstack/react-query";

import { paymentFeesKeys } from "@/features/payment-fees/hooks/payment-fees.keys";
import { updatePaymentFees } from "@/features/payment-fees/services/payment-fees.service";

export function useSavePaymentFeesMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updatePaymentFees,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: paymentFeesKeys.all });
      void queryClient.invalidateQueries({ queryKey: ["reports"] });
    },
  });
}
