import { FileText, X } from "lucide-react";

import { ReceivableAccountHint } from "@/features/finance/components/receivables/ReceivableAccountHint";
import { ReceivableInstallmentList } from "@/features/finance/components/receivables/ReceivableInstallmentList";
import { ReceivableSummary } from "@/features/finance/components/receivables/ReceivableSummary";
import { isPendingStatus } from "@/features/finance/finance.rules";
import { useReceivablePayment } from "@/features/finance/hooks/useReceivablePayment";

import type {
  AccountReceivable,
  FinanceAccount,
  ReceivableInstallment,
} from "@/features/finance/finance.types";

interface ReceivableDetailsProps {
  receivable: AccountReceivable;
  installments: ReceivableInstallment[];
  accounts: FinanceAccount[];
  isLoading?: boolean;
  isPaying?: boolean;
  onPay: (installment: ReceivableInstallment, accountId: string, amount: number) => void;
  onClose: () => void;
}

export function ReceivableDetails({
  receivable,
  installments,
  accounts,
  isLoading = false,
  isPaying = false,
  onPay,
  onClose,
}: ReceivableDetailsProps) {
  const payment = useReceivablePayment({ installments, accounts, onPay });
  const totalPaid = installments.reduce((total, installment) => total + installment.paidAmount, 0);
  const hasActiveInstallments = installments.some((installment) => isPendingStatus(installment.status));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-gray-200 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-gray-500" />
              <h2 className="truncate text-lg font-semibold text-gray-900">Detalhes da conta</h2>
            </div>
            <p className="mt-1 truncate text-sm text-gray-500">{receivable.description}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
            aria-label="Fechar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 sm:p-6">
          <div className="space-y-6">
            <ReceivableSummary receivable={receivable} totalPaid={totalPaid} />

            <ReceivableInstallmentList
              installments={installments}
              accounts={accounts}
              payment={payment}
              isLoading={isLoading}
              isPaying={isPaying}
            />

            {hasActiveInstallments && <ReceivableAccountHint hasAccounts={accounts.length > 0} />}
          </div>
        </div>

        <div className="flex justify-end border-t border-gray-200 px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 items-center justify-center rounded-lg border border-gray-200 px-5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
