import { PayableInstallmentItem } from "@/features/finance/components/payables/PayableInstallmentItem";

import type { PayableInstallment } from "@/features/finance/finance.types";

interface PayableInstallmentListProps {
  installments: PayableInstallment[];
  isLoading: boolean;
  onPay: (installment: PayableInstallment) => void;
}

function ListBody({ installments, isLoading, onPay }: PayableInstallmentListProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 2 }).map((_, index) => (
          <div key={index} className="h-24 animate-pulse rounded-xl bg-slate-100" />
        ))}
      </div>
    );
  }

  if (installments.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center">
        <p className="text-sm text-slate-500">Nenhuma parcela encontrada.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {installments.map((installment) => (
        <PayableInstallmentItem key={installment.id} installment={installment} onPay={onPay} />
      ))}
    </div>
  );
}

export function PayableInstallmentList(props: PayableInstallmentListProps) {
  return (
    <div className="overflow-y-auto px-6 py-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-slate-900">Parcelas</h3>
          <p className="mt-1 text-sm text-slate-500">Acompanhe vencimentos e pagamentos.</p>
        </div>
      </div>

      <ListBody {...props} />
    </div>
  );
}
