import { useState } from "react";

import { useAccountsPayableQuery, usePayableInstallmentsQuery } from "@/features/finance/hooks/titles.queries";
import {
  useCreatePayableMutation,
  usePayPayableInstallmentMutation,
} from "@/features/finance/hooks/titles.mutations";

import type { PayableStatusFilter } from "@/features/finance/components/payables/PayableFilters";
import type {
  AccountPayable,
} from "@/features/finance/finance.types";
import type {
  CreatePayableInput,
} from "@/features/finance/finance.inputs";

/** Filtros, lista, conta selecionada, pagamento e cadastro da aba "A pagar". */
export function usePayablesTab() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<PayableStatusFilter>("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selected, setSelected] = useState<AccountPayable | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const listQuery = useAccountsPayableQuery({
    search: search || undefined,
    status: status === "all" ? undefined : status,
    startDate: startDate || undefined,
    endDate: endDate || undefined,
  });

  const installmentsQuery = usePayableInstallmentsQuery(selected?.id);
  const payMutation = usePayPayableInstallmentMutation();
  const createMutation = useCreatePayableMutation();

  return {
    filters: { search, status, startDate, endDate },
    setSearch,
    setStatus,
    setStartDate,
    setEndDate,
    payables: listQuery.data?.payables ?? [],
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
    isFormOpen,
    openForm: () => setIsFormOpen(true),
    closeForm: () => setIsFormOpen(false),
    isCreating: createMutation.isPending,
    create: (input: CreatePayableInput) =>
      createMutation.mutate(input, { onSuccess: () => setIsFormOpen(false) }),
  };
}
