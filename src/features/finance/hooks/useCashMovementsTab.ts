import { useState } from "react";

import { useCashMovementsQuery } from "@/features/finance/hooks/cash.queries";

import type { CashMovementTypeFilter } from "@/features/finance/components/cash/CashMovementFilters";

/** Filtros e paginação das movimentações; mudar um filtro volta para a página 1. */
export function useCashMovementsTab() {
  const [type, setType] = useState<CashMovementTypeFilter>("all");
  const [accountId, setAccountId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);

  const query = useCashMovementsQuery({
    type: type === "all" ? undefined : type,
    accountId: accountId || undefined,
    startDate: startDate || undefined,
    endDate: endDate || undefined,
    page,
  });

  function withPageReset<T>(setter: (value: T) => void) {
    return (value: T) => {
      setter(value);
      setPage(1);
    };
  }

  return {
    filters: { type, accountId, startDate, endDate },
    setType: withPageReset(setType),
    setAccountId: withPageReset(setAccountId),
    setStartDate: withPageReset(setStartDate),
    setEndDate: withPageReset(setEndDate),
    movements: query.data?.movements ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    page,
    totalPages: query.data?.totalPages ?? 1,
    setPage,
  };
}
