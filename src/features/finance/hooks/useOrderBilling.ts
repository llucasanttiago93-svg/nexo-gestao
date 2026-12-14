import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { buildInstallmentPreview, type OrderBillingInput } from "@/features/finance/finance.billing.rules";
import { useFinanceAccountsQuery } from "@/features/finance/hooks/accounts.queries";
import { financeQueryKeys } from "@/features/finance/hooks/finance.keys";
import { usePayReceivableInstallmentMutation } from "@/features/finance/hooks/titles.mutations";
import { useReceivableInstallmentsQuery } from "@/features/finance/hooks/titles.queries";
import { createOrderReceivable, getOrderReceivable } from "@/features/finance/services/finance.order-billing.service";
import { getLocalToday } from "@/utils/date-range";
import { getErrorMessage } from "@/utils/errors";

interface BillingOrder {
  id: string;
  total: number;
  paymentMethod: string | null;
}

/** Cobrança do pedido: lançar no financeiro (à vista ou parcelado) e receber as parcelas. */
export function useOrderBilling(order: BillingOrder) {
  const queryClient = useQueryClient();
  const receivable = useQuery({ queryKey: financeQueryKeys.orderReceivable(order.id), queryFn: () => getOrderReceivable(order.id) });
  const installments = useReceivableInstallmentsQuery(receivable.data?.id);
  const accounts = useFinanceAccountsQuery();
  const pay = usePayReceivableInstallmentMutation();
  const [form, setForm] = useState({ installments: 1, firstDueDate: getLocalToday(), intervalDays: 30, paymentMethod: order.paymentMethod ?? "" });
  const [detailsOpen, setDetailsOpen] = useState(false);

  // Receber uma parcela muda o "pago" do pedido.
  const refreshOrder = () => void queryClient.invalidateQueries({ queryKey: ["orders"] });
  const create = useMutation({
    mutationFn: (input: OrderBillingInput) => createOrderReceivable(input),
    onSuccess: () => { void queryClient.invalidateQueries({ queryKey: financeQueryKeys.receivables() }); refreshOrder(); },
  });

  return {
    receivable: receivable.data ?? null,
    isLoading: receivable.isLoading,
    loadError: receivable.error,
    retry: () => void receivable.refetch(),
    installments: installments.data ?? [],
    accounts: accounts.data ?? [],
    form,
    setForm: (changes: Partial<typeof form>) => setForm((current) => ({ ...current, ...changes })),
    preview: buildInstallmentPreview(order.total, form),
    launch: () => create.mutate({ orderId: order.id, ...form, paymentMethod: form.paymentMethod || null }),
    isLaunching: create.isPending,
    launchError: create.error ? getErrorMessage(create.error, "Não foi possível lançar a cobrança.") : null,
    detailsOpen,
    openDetails: () => setDetailsOpen(true),
    closeDetails: () => setDetailsOpen(false),
    isPaying: pay.isPending,
    payInstallment: (installmentId: string, financialAccountId: string, amount: number) =>
      pay.mutate({ installmentId, financialAccountId, amount }, { onSuccess: refreshOrder }),
  };
}
