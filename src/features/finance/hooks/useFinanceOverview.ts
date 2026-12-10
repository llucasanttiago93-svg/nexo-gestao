import { useState } from "react";

import {
  useFinanceAccountsQuery,
  useFinanceCategoriesQuery,
} from "@/features/finance/hooks/accounts.queries";
import {
  useCashFlowQuery,
  useFinanceSummaryQuery,
} from "@/features/finance/hooks/cash.queries";

/** Primeiro dia do mês, `months` meses atrás, em AAAA-MM-DD. */
function getDateMonthsAgo(months: number): string {
  const date = new Date();

  date.setMonth(date.getMonth() - months);
  date.setDate(1);

  return date.toISOString().slice(0, 10);
}

const CASH_FLOW_MONTHS = 5;

/** Dados da visão geral e as listas de contas e categorias usadas pelas outras abas. */
export function useFinanceOverview() {
  const [startDate] = useState(() => getDateMonthsAgo(CASH_FLOW_MONTHS));
  const [endDate] = useState(() => new Date().toISOString().slice(0, 10));

  const summaryQuery = useFinanceSummaryQuery();
  const accountsQuery = useFinanceAccountsQuery();
  const categoriesQuery = useFinanceCategoriesQuery();
  const cashFlowQuery = useCashFlowQuery(startDate, endDate);

  return {
    summary: summaryQuery.data,
    isSummaryError: summaryQuery.isError,
    isLoading:
      summaryQuery.isLoading || accountsQuery.isLoading || categoriesQuery.isLoading,
    accounts: accountsQuery.data ?? [],
    isAccountsLoading: accountsQuery.isLoading,
    categories: categoriesQuery.data ?? [],
    cashFlow: cashFlowQuery.data ?? [],
    isCashFlowLoading: cashFlowQuery.isLoading,
  };
}
