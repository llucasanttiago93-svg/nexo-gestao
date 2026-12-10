import { useMutation, useQueryClient } from "@tanstack/react-query";

import { financeQueryKeys } from "@/features/finance/hooks/finance.keys";
import {
  createFinanceAccount,
  getOrCreateDefaultFinanceAccount,
  transferBetweenFinanceAccounts,
  updateFinanceAccount,
} from "@/features/finance/services/finance.accounts.service";
import { createDefaultFinanceCategories } from "@/features/finance/services/finance.categories.service";

import type {
  UpdateFinanceAccountInput,
} from "@/features/finance/finance.inputs";

/** Invalida as listas de contas e o resumo financeiro. */
function useInvalidateAccounts() {
  const queryClient = useQueryClient();

  return () => {
    queryClient.invalidateQueries({ queryKey: financeQueryKeys.accounts() });
    queryClient.invalidateQueries({ queryKey: financeQueryKeys.summary() });
  };
}

export function useCreateFinanceAccountMutation() {
  const invalidate = useInvalidateAccounts();

  return useMutation({ mutationFn: createFinanceAccount, onSuccess: invalidate });
}

export function useUpdateFinanceAccountMutation() {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateAccounts();

  return useMutation({
    mutationFn: ({ accountId, input }: { accountId: string; input: UpdateFinanceAccountInput }) =>
      updateFinanceAccount(accountId, input),

    onSuccess: (_, { accountId }) => {
      invalidate();
      queryClient.invalidateQueries({ queryKey: financeQueryKeys.account(accountId) });
    },
  });
}

export function useGetOrCreateDefaultFinanceAccountMutation() {
  const invalidate = useInvalidateAccounts();

  return useMutation({ mutationFn: getOrCreateDefaultFinanceAccount, onSuccess: invalidate });
}

export function useCreateDefaultFinanceCategoriesMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createDefaultFinanceCategories,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: financeQueryKeys.categories() });
    },
  });
}

export function useTransferFinanceAccountMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: transferBetweenFinanceAccounts,
    onSuccess: () => {
      for (const key of ["accounts", "cash-movements", "summary", "cash-flow"]) {
        queryClient.invalidateQueries({ queryKey: ["finance", key] });
      }
    },
  });
}
