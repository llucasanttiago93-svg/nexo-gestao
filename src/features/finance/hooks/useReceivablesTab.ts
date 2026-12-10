import { useState } from "react";

import { useAccountsReceivableQuery, useReceivableInstallmentsQuery } from "@/features/finance/hooks/titles.queries";
import { usePayReceivableInstallmentMutation } from "@/features/finance/hooks/titles.mutations";

import type { ReceivableStatusFilter } from "@/features/finance/components/receivables/ReceivableFilters";
import type { AccountReceivable } from "@/features/finance/finance.types";

/** Filtros, lista, conta selecionada e recebimento da aba "A receber". */
export function useReceivablesTab() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ReceivableStatusFilter>("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selected, setSelected] = useState<AccountReceivable | null>(null);

  const listQuery = useAccountsReceivableQuery({
    search: search || undefined,
    status: status === "all" ? undefined : status,
    startDate: startDate || undefined,
    endDate: endDate || undefined,
  });

  const installmentsQuery = useReceivableInstallmentsQuery(selected?.id);
  const payMutation = usePayReceivableInstallmentMutation();

  return {
    filters: { search, status, startDate, endDate },
    setSearch,
    setStatus,
    setStartDate,
    setEndDate,
    receivables: listQuery.data?.receivables ?? [],
    isLoading: listQuery.isLoading,
    isError: listQuery.isError,
    selected,
    select: setSelected,
    closeDetails: () => setSelected(null),
    installments: installmentsQuery.data ?? [],
    isInstallmentsLoading: installmentsQuery.isLoading,
    isPaying: payMutation.isPending,
    pay: (installmentId: string, financialAccountId: string, amount: number) =>
      payMutation.mutate({ installmentId, financialAccountId, amount }),
  };
}
