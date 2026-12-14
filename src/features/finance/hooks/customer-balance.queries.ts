import { useQuery } from "@tanstack/react-query";

import { financeQueryKeys } from "@/features/finance/hooks/finance.keys";
import { getCustomerBalance, getDebtors } from "@/features/finance/services/finance.customer.service";

export function useCustomerBalanceQuery(customerId: string | undefined) {
  return useQuery({
    queryKey: financeQueryKeys.customerBalance(customerId ?? ""),
    queryFn: () => getCustomerBalance(customerId as string),
    enabled: Boolean(customerId),
  });
}

export function useDebtorsQuery() {
  return useQuery({ queryKey: [...financeQueryKeys.all, "debtors"], queryFn: getDebtors });
}
