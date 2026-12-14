import { ArrowDownToLine, CalendarDays, CheckCircle2 } from "lucide-react";

import { useSettings } from "@/features/settings/hooks/useSettings";
import { getEffectiveStatus } from "@/features/finance/finance.rules";
import { getLocalToday } from "@/utils/date-range";
import { getReceivableDetailStatus } from "@/features/finance/components/receivables/receivable-status";
import { ReceivablePaymentForm } from "@/features/finance/components/receivables/ReceivablePaymentForm";
import { getInstallmentRemaining } from "@/features/finance/finance.format";
import { isPendingStatus } from "@/features/finance/finance.rules";
import { Can } from "@/features/permissions/components/Can";
import { PixChargeButton } from "@/features/pix/components/PixChargeButton";

import type { ReceivablePayment } from "@/features/finance/hooks/useReceivablePayment";
import type { FinanceAccount, ReceivableInstallment } from "@/features/finance/finance.types";

interface ReceivableInstallmentItemProps {
  installment: ReceivableInstallment;
  accounts: FinanceAccount[];
  payment: ReceivablePayment;
  isPaying: boolean;
}

export function ReceivableInstallmentItem({
  installment,
  accounts,
  payment,
  isPaying,
}: ReceivableInstallmentItemProps) {
  const { formatCurrency, formatDate } = useSettings();
  const remaining = getInstallmentRemaining(installment);
  const canPay = isPendingStatus(installment.status) && remaining > 0;
  const isOpenForPayment = payment.payingId === installment.id;
  const status = getReceivableDetailStatus(getEffectiveStatus(installment.status, installment.dueDate, getLocalToday()));

  return (
    <div className="rounded-xl border border-gray-200 p-4">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-gray-900">
              Parcela {installment.installmentNumber}
            </span>
            <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${status.className}`}>
              {status.label}
            </span>
          </div>

          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5" />
              Vencimento: {formatDate(installment.dueDate)}
            </span>
            <span>Valor: {formatCurrency(installment.amount)}</span>
            {installment.paidAmount > 0 && (
              <span className="text-emerald-600">Pago: {formatCurrency(installment.paidAmount)}</span>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="text-left sm:text-right">
            <p className="text-xs text-gray-500">Restante</p>
            <p className="text-base font-bold text-gray-900">{formatCurrency(remaining)}</p>
          </div>

          {canPay && !isOpenForPayment && (
            <PixChargeButton
              amount={remaining}
              reference={`PARCELA${installment.installmentNumber}`}
              title={`Parcela ${installment.installmentNumber}, vencimento ${formatDate(installment.dueDate)}`}
            />
          )}

          {canPay && !isOpenForPayment && (
            <Can permission="finance.pay">
              <button
                type="button"
                disabled={isPaying || accounts.length === 0}
                onClick={() => payment.open(installment)}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 text-sm font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ArrowDownToLine className="h-4 w-4" />
                Receber
              </button>
            </Can>
          )}

          {canPay && isOpenForPayment && (
            <ReceivablePaymentForm
              installment={installment}
              remaining={remaining}
              accounts={accounts}
              payment={payment}
              isPaying={isPaying}
            />
          )}

          {installment.status === "paid" && (
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600">
              <CheckCircle2 className="h-4 w-4" />
              Recebido
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
