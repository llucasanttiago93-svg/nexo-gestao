import { useState } from "react";

import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { OrderBillingForm } from "@/features/finance/components/order-billing/OrderBillingForm";
import { ReceivableDetails } from "@/features/finance/components/receivables/ReceivableDetails";
import { useOrderBilling } from "@/features/finance/hooks/useOrderBilling";
import { useSettings } from "@/features/settings/hooks/useSettings";

/** Nada recebido ainda: dá para refazer as parcelas (todo pedido nasce com 1 parcela). */
function BillingForms({ billing, paid, cancelled }: { billing: ReturnType<typeof useOrderBilling>; paid: number; cancelled: boolean }) {
  const [open, setOpen] = useState(false);
  if (!billing.receivable) {
    return cancelled ? <p className="text-sm text-slate-500">Pedido cancelado: não há o que cobrar.</p> : <OrderBillingForm billing={billing} />;
  }
  if (paid > 0 || cancelled) return null;
  if (open) return <OrderBillingForm billing={billing} />;
  return (
    <button type="button" onClick={() => setOpen(true)} className="text-sm font-medium text-blue-600 hover:underline">
      Parcelar de outro jeito
    </button>
  );
}

interface OrderBillingCardProps {
  order: { id: string; customerId: string | null; total: number; paymentMethod: string | null; status: string };
}

/** Cobrança do pedido no financeiro: lançar as parcelas e receber cada uma. */
export function OrderBillingCard({ order }: OrderBillingCardProps) {
  const billing = useOrderBilling(order);
  const { formatCurrency } = useSettings();

  if (billing.loadError) {
    return <ErrorPanel title="Não foi possível carregar a cobrança do pedido" error={billing.loadError} onRetry={billing.retry} />;
  }
  if (billing.isLoading) return <div className="h-32 animate-pulse rounded-xl bg-slate-100" />;

  const paid = billing.installments.reduce((sum, item) => sum + item.paidAmount, 0);
  const open = billing.installments.filter((item) => item.paidAmount < item.amount && item.status !== "cancelled" && item.status !== "refunded");
  const openAmount = open.reduce((sum, item) => sum + item.amount - item.paidAmount, 0);
  const usable = billing.usableCredit(openAmount);

  return (
    <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div>
        <h2 className="text-sm font-semibold text-slate-900">Cobrança</h2>
        <p className="mt-1 text-sm text-slate-500">
          {billing.receivable
            ? `${billing.installments.length} ${billing.installments.length === 1 ? "parcela" : "parcelas"} · recebido ${formatCurrency(paid)} de ${formatCurrency(billing.receivable.totalAmount)}`
            : "Lance o valor do pedido no financeiro para controlar o que o cliente pagou e o que falta."}
        </p>
      </div>

      {billing.receivable ? (
        <button type="button" onClick={billing.openDetails}
          className="h-10 w-full rounded-lg border border-slate-200 text-sm font-medium hover:bg-slate-50">
          {open.length > 0 ? "Ver parcelas e receber" : "Ver parcelas"}
        </button>
      ) : null}
      {billing.receivable && usable > 0 && (
        <button type="button" onClick={billing.applyCredit} disabled={billing.isUsingCredit}
          className="h-10 w-full rounded-lg border border-emerald-200 bg-emerald-50 text-sm font-medium text-emerald-800 hover:bg-emerald-100 disabled:opacity-60">
          {billing.isUsingCredit ? "Abatendo..." : `Usar ${formatCurrency(usable)} do saldo do cliente`}
        </button>
      )}
      {billing.creditError && <p role="alert" className="text-sm text-red-700">{billing.creditError}</p>}
      <BillingForms billing={billing} paid={paid} cancelled={order.status === "cancelled"} />

      {billing.detailsOpen && billing.receivable && (
        <ReceivableDetails
          receivable={billing.receivable}
          installments={billing.installments}
          accounts={billing.accounts}
          isPaying={billing.isPaying}
          onPay={(installment, accountId, amount) => billing.payInstallment(installment.id, accountId, amount)}
          onClose={billing.closeDetails}
        />
      )}
    </section>
  );
}
