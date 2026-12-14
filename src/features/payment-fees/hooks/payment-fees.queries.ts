import { useQuery } from "@tanstack/react-query";

import { paymentFeesKeys } from "@/features/payment-fees/hooks/payment-fees.keys";
import { getPaymentFees } from "@/features/payment-fees/services/payment-fees.service";

export function usePaymentFeesQuery() {
  return useQuery({ queryKey: paymentFeesKeys.all, queryFn: getPaymentFees });
}
