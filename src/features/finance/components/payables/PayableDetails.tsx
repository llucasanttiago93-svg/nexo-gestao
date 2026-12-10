import { X } from "lucide-react";

import { useSettings } from "@/features/settings/hooks/useSettings";
import { PayableInstallmentList } from "@/features/finance/components/payables/PayableInstallmentList";
import { PayablePaymentForm } from "@/features/finance/components/payables/PayablePaymentForm";
import { usePayablePayment } from "@/features/finance/hooks/usePayablePayment";

import type { AccountPayable, FinanceAccount, PayableInstallment } from "@/features/finance/finance.types";

interface PayableDetailsProps {
  payable: AccountPayable;
  installments: PayableInstallment[];
  accounts: FinanceAccount[];
  isLoading?: boolean;
  isPaying?: boolean;
  onClose: () => void;
  onPay: (installment: PayableInstallment, accountId: string, amount: number) => void;
}

function SummaryValue({ label, value, valueClassName }: { label: string; value: string; valueClassName: string }) {
  return (
    <div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className={`mt-1 text-lg font-semibold ${valueClassName}`}>{value}</p>
    </div>
  );
}

export function PayableDetails({
  payable,
  installments,
  accounts,
  isLoading = false,
  isPaying = false,
  onClose,
  onPay,
}: PayableDetailsProps) {
  const { formatCurrency } = useSettings();
  const payment = usePayablePayment({ installments, accounts, onPay });
  const totalPaid = installments.reduce((total, installment) => total + Number(installment.paidAmount), 0);
  const remaining = Math.max(Number(payable.totalAmount) - totalPaid, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Conta a pagar</p>
            <h2 className="mt-1 text-xl font-semibold text-slate-900">{payable.description}</h2>
            {payable.notes && <p className="mt-1 text-sm text-slate-500">{payable.notes}</p>}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Fechar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 border-b border-slate-200 bg-slate-50 px-6 py-5 sm:grid-cols-3">
          <SummaryValue label="Total" value={formatCurrency(Number(payable.totalAmount))} valueClassName="text-slate-900" />
          <SummaryValue label="Pago" value={formatCurrency(totalPaid)} valueClassName="text-emerald-600" />
          <SummaryValue label="Restante" value={formatCurrency(remaining)} valueClassName="text-slate-900" />
        </div>

        <PayableInstallmentList installments={installments} isLoading={isLoading} onPay={payment.open} />

        {payment.installment && <PayablePaymentForm payment={payment} accounts={accounts} isPaying={isPaying} />}
      </div>
    </div>
  );
}
