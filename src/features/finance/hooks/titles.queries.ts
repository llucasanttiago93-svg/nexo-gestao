import { useQuery } from "@tanstack/react-query";

import { financeQueryKeys } from "@/features/finance/hooks/finance.keys";
import {
  getAccountPayable,
  getAccountsPayable,
  getPayableInstallments,
} from "@/features/finance/services/finance.payables.service";
import {
  getAccountReceivable,
  getAccountsReceivable,
  getReceivableInstallments,
} from "@/features/finance/services/finance.receivables.service";

import type {
  FinanceListParams,
} from "@/features/finance/finance.inputs";

// Contas a receber

export function useAccountsReceivableQuery(params: FinanceListParams = {}) {
  return useQuery({
    queryKey: financeQueryKeys.receivableList(params),
    queryFn: () => getAccountsReceivable(params),
  });
}

export function useAccountReceivableQuery(receivableId: string | undefined) {
  return useQuery({
    queryKey: financeQueryKeys.receivable(receivableId ?? ""),
    queryFn: () => getAccountReceivable(receivableId as string),
    enabled: Boolean(receivableId),
  });
}

export function useReceivableInstallmentsQuery(receivableId: string | undefined) {
  return useQuery({
    queryKey: financeQueryKeys.receivableInstallments(receivableId ?? ""),
    queryFn: () => getReceivableInstallments(receivableId as string),
    enabled: Boolean(receivableId),
  });
}

// Contas a pagar

export function useAccountsPayableQuery(params: FinanceListParams = {}) {
  return useQuery({
    queryKey: financeQueryKeys.payableList(params),
    queryFn: () => getAccountsPayable(params),
  });
}

export function useAccountPayableQuery(payableId: string | undefined) {
  return useQuery({
    queryKey: financeQueryKeys.payable(payableId ?? ""),
    queryFn: () => getAccountPayable(payableId as string),
    enabled: Boolean(payableId),
  });
}

export function usePayableInstallmentsQuery(payableId: string | undefined) {
  return useQuery({
    queryKey: financeQueryKeys.payableInstallments(payableId ?? ""),
    queryFn: () => getPayableInstallments(payableId as string),
    enabled: Boolean(payableId),
  });
}
