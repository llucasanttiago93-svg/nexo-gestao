import { CheckCircle2, Wallet } from "lucide-react";

import { useSettings } from "@/features/settings/hooks/useSettings";
import { PayableStatusBadge } from "@/features/finance/components/payables/PayableStatusBadge";
import { getInstallmentRemaining } from "@/features/finance/finance.format";

import type { PayableInstallment } from "@/features/finance/finance.types";
import { Can } from "@/features/permissions/components/Can";

interface PayableInstallmentItemProps {
  installment: PayableInstallment;
  onPay: (installment: PayableInstallment) => void;
}

function InfoValue({ label, value }: { label: string; value: string }) {
  return (
    <span>
      {label}: <strong className="font-medium text-slate-700">{value}</strong>
    </span>
  );
}

export function PayableInstallmentItem({ installment, onPay }: PayableInstallmentItemProps) {
  const { formatCurrency, formatDate } = useSettings();
  const canPay = getInstallmentRemaining(installment) > 0 && installment.status !== "cancelled";

  return (
    <div className="rounded-xl border border-slate-200 p-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-slate-900">{installment.installmentNumber}ª parcela</span>
            <PayableStatusBadge status={installment.status} />
          </div>

          <div className="mt-2 grid gap-1 text-sm text-slate-500 sm:grid-cols-3 sm:gap-4">
            <InfoValue label="Vencimento" value={formatDate(installment.dueDate)} />
            <InfoValue label="Valor" value={formatCurrency(Number(installment.amount))} />
            <InfoValue label="Pago" value={formatCurrency(Number(installment.paidAmount))} />
          </div>
        </div>

        {canPay && (
          <Can permission="finance.pay">
            <button
              type="button"
              onClick={() => onPay(installment)}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
            >
              <Wallet size={16} />
              Pagar
            </button>
          </Can>
        )}

        {installment.status === "paid" && (
          <div className="inline-flex shrink-0 items-center gap-2 text-sm font-medium text-emerald-600">
            <CheckCircle2 size={18} />
            Quitado
          </div>
        )}
      </div>
    </div>
  );
}
