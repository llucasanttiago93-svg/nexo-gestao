import { ArrowRight, CalendarDays } from "lucide-react";

import { useSettings } from "@/features/settings/hooks/useSettings";
import { PayableStatusBadge } from "@/features/finance/components/payables/PayableStatusBadge";

import type { AccountPayable } from "@/features/finance/finance.types";

interface PayableCardListProps {
  payables: AccountPayable[];
  isLoading: boolean;
  onSelect: (payable: AccountPayable) => void;
}

/** Contas a pagar em lista (telas pequenas). */
export function PayableCardList({ payables, isLoading, onSelect }: PayableCardListProps) {
  const { formatCurrency, formatDate } = useSettings();

  if (isLoading) {
    return (
      <div className="divide-y divide-slate-100 md:hidden">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="p-4">
            <div className="h-20 animate-pulse rounded-lg bg-slate-100" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="divide-y divide-slate-100 md:hidden">
      {payables.map((payable) => (
        <button
          key={payable.id}
          type="button"
          onClick={() => onSelect(payable)}
          className="flex w-full items-center justify-between gap-4 p-4 text-left transition hover:bg-slate-50"
        >
          <div className="min-w-0">
            <div className="truncate font-medium text-slate-900">{payable.description}</div>
            <div className="mt-1 text-sm text-slate-500">{formatCurrency(payable.totalAmount)}</div>

            {payable.nextDueDate && (
              <div className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                <CalendarDays size={13} />
                <span>Vencimento: {formatDate(payable.nextDueDate)}</span>
              </div>
            )}

            <PayableStatusBadge status={payable.status} dueDate={payable.nextDueDate} className="mt-2" />
          </div>

          <ArrowRight size={18} className="shrink-0 text-slate-400" />
        </button>
      ))}
    </div>
  );
}
