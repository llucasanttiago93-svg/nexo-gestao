import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { buildInstallmentPreview, type OrderBillingInput } from "@/features/finance/finance.billing.rules";
import { getUsableCredit } from "@/features/finance/finance.credit.rules";
import { useFinanceAccountsQuery } from "@/features/finance/hooks/accounts.queries";
import { useApplyCustomerCreditMutation, useCustomerCreditQuery } from "@/features/finance/hooks/customer-credit.queries";
import { financeQueryKeys } from "@/features/finance/hooks/finance.keys";
import { usePayReceivableInstallmentMutation } from "@/features/finance/hooks/titles.mutations";
import { useReceivableInstallmentsQuery } from "@/features/finance/hooks/titles.queries";
import { createOrderReceivable, getOrderReceivable } from "@/features/finance/services/finance.order-billing.service";
import { getLocalToday } from "@/utils/date-range";
import { getErrorMessage } from "@/utils/errors";

interface BillingOrder {
  id: string;
  customerId: string | null;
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
  const credit = useCustomerCreditQuery(order.customerId ?? undefined);
  const applyCredit = useApplyCustomerCreditMutation();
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
    /** Saldo a favor do cliente que dá para abater desta cobrança. */
    usableCredit: (openAmount: number) => getUsableCredit(credit.data?.balance ?? 0, openAmount),
    applyCredit: () => order.customerId && receivable.data
      && applyCredit.mutate({ customerId: order.customerId, receivableId: receivable.data.id }, { onSuccess: refreshOrder }),
    isUsingCredit: applyCredit.isPending,
    creditError: applyCredit.error ? getErrorMessage(applyCredit.error, "Não foi possível usar o saldo.") : null,
    payInstallment: (installmentId: string, financialAccountId: string, amount: number) =>
      pay.mutate({ installmentId, financialAccountId, amount }, { onSuccess: refreshOrder }),
  };
}
