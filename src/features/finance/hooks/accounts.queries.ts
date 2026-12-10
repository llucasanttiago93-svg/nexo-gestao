import { useQuery } from "@tanstack/react-query";

import { financeQueryKeys } from "@/features/finance/hooks/finance.keys";
import {
  getFinanceAccount,
  getFinanceAccounts,
} from "@/features/finance/services/finance.accounts.service";
import { getFinanceCategories } from "@/features/finance/services/finance.categories.service";

export function useFinanceAccountsQuery() {
  return useQuery({
    queryKey: financeQueryKeys.accountList(),
    queryFn: getFinanceAccounts,
  });
}

export function useFinanceAccountQuery(accountId: string | undefined) {
  return useQuery({
    queryKey: financeQueryKeys.account(accountId ?? ""),
    queryFn: () => getFinanceAccount(accountId as string),
    enabled: Boolean(accountId),
  });
}

export function useFinanceCategoriesQuery() {
  return useQuery({
    queryKey: financeQueryKeys.categories(),
    queryFn: getFinanceCategories,
  });
}
