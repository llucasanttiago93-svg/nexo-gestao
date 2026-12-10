import { useQuery } from "@tanstack/react-query";

import { financeQueryKeys } from "@/features/finance/hooks/finance.keys";
import {
  getCashFlow,
  getCashMovements,
  getFinanceSummary,
} from "@/features/finance/services/finance.cash.service";

import type {
  CashMovementListParams,
} from "@/features/finance/finance.inputs";

export function useCashMovementsQuery(params: CashMovementListParams = {}) {
  return useQuery({
    queryKey: financeQueryKeys.cashMovementList(params),
    queryFn: () => getCashMovements(params),
  });
}

export function useFinanceSummaryQuery() {
  return useQuery({
    queryKey: financeQueryKeys.summary(),
    queryFn: getFinanceSummary,
  });
}

export function useCashFlowQuery(startDate: string, endDate: string) {
  return useQuery({
    queryKey: financeQueryKeys.cashFlow(startDate, endDate),
    queryFn: () => getCashFlow(startDate, endDate),
    enabled: Boolean(startDate && endDate),
  });
}
