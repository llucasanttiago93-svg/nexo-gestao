import { useSettings } from "@/features/settings/hooks/useSettings";
import { getEffectiveStatus } from "@/features/finance/finance.rules";
import { getLocalToday } from "@/utils/date-range";
import { getReceivableDetailStatus } from "@/features/finance/components/receivables/receivable-status";

import type { AccountReceivable } from "@/features/finance/finance.types";

function SummaryBox({ label, value, valueClassName }: { label: string; value: string; valueClassName: string }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
      <p className="text-xs font-medium text-gray-500">{label}</p>
      <p className={`mt-1 text-xl font-bold ${valueClassName}`}>{value}</p>
    </div>
  );
}

interface ReceivableSummaryProps {
  receivable: AccountReceivable;
  totalPaid: number;
}

/** Totais, status e vínculo com pedido de uma conta a receber. */
export function ReceivableSummary({ receivable, totalPaid }: ReceivableSummaryProps) {
  const { formatCurrency } = useSettings();
  const remainingAmount = Math.max(receivable.totalAmount - totalPaid, 0);
  const status = getReceivableDetailStatus(getEffectiveStatus(receivable.status, receivable.nextDueDate, getLocalToday()));

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryBox label="Valor total" value={formatCurrency(receivable.totalAmount)} valueClassName="text-gray-900" />
        <SummaryBox label="Já recebido" value={formatCurrency(totalPaid)} valueClassName="text-emerald-600" />
        <SummaryBox label="Saldo restante" value={formatCurrency(remainingAmount)} valueClassName="text-gray-900" />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-gray-500">Status</span>
            <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${status.className}`}>
              {status.label}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 p-4">
          <p className="text-xs font-medium text-gray-500">Pedido</p>
          <p className="mt-1 text-sm font-medium text-gray-900">
            {receivable.orderId ? "Pedido vinculado" : "Sem pedido vinculado"}
          </p>
        </div>
      </div>
    </>
  );
}
