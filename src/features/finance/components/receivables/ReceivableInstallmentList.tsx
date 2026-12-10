import { CalendarDays, Loader2 } from "lucide-react";

import { ReceivableInstallmentItem } from "@/features/finance/components/receivables/ReceivableInstallmentItem";
import { installmentCountLabel } from "@/features/finance/finance.format";

import type { ReceivablePayment } from "@/features/finance/hooks/useReceivablePayment";
import type { FinanceAccount, ReceivableInstallment } from "@/features/finance/finance.types";

interface ReceivableInstallmentListProps {
  installments: ReceivableInstallment[];
  accounts: FinanceAccount[];
  payment: ReceivablePayment;
  isLoading: boolean;
  isPaying: boolean;
}

function ListBody({ installments, accounts, payment, isLoading, isPaying }: ReceivableInstallmentListProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-gray-200 bg-gray-50 p-8">
        <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
      </div>
    );
  }

  if (installments.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 p-8 text-center">
        <CalendarDays className="mx-auto h-8 w-8 text-gray-300" />
        <p className="mt-3 text-sm font-medium text-gray-900">Nenhuma parcela encontrada</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {installments.map((installment) => (
        <ReceivableInstallmentItem
          key={installment.id}
          installment={installment}
          accounts={accounts}
          payment={payment}
          isPaying={isPaying}
        />
      ))}
    </div>
  );
}

export function ReceivableInstallmentList(props: ReceivableInstallmentListProps) {
  return (
    <section>
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-gray-900">Parcelas</h3>
          <p className="mt-1 text-sm text-gray-500">Acompanhe vencimentos e recebimentos.</p>
        </div>

        <span className="text-sm font-medium text-gray-500">
          {installmentCountLabel(props.installments.length)}
        </span>
      </div>

      <ListBody {...props} />
    </section>
  );
}
