import { ChevronRight } from "lucide-react";

import { useSettings } from "@/features/settings/hooks/useSettings";
import { ReceivableStatusBadge } from "@/features/finance/components/receivables/ReceivableStatusBadge";

import type { AccountReceivable } from "@/features/finance/finance.types";

interface ReceivableCardListProps {
  receivables: AccountReceivable[];
  onSelect?: (receivable: AccountReceivable) => void;
}

/** Lista de contas a receber em cartões (telas pequenas). */
export function ReceivableCardList({ receivables, onSelect }: ReceivableCardListProps) {
  const { formatCurrency } = useSettings();

  return (
    <div className="space-y-3 md:hidden">
      {receivables.map((receivable) => (
        <button
          key={receivable.id}
          type="button"
          onClick={() => onSelect?.(receivable)}
          className="w-full rounded-xl border border-gray-200 bg-white p-4 text-left shadow-sm transition hover:border-gray-300"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-gray-900">{receivable.customerName || "Cliente não informado"}</p>
              <p className="truncate text-xs text-gray-500">{receivable.description}</p>

            </div>

            <ChevronRight className="h-4 w-4 shrink-0 text-gray-400" />
          </div>

          <div className="mt-4 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs text-gray-500">Valor</p>
              <p className="mt-1 text-lg font-bold text-gray-900">
                {formatCurrency(receivable.totalAmount)}
              </p>
            </div>

            <ReceivableStatusBadge receivable={receivable} />
          </div>
        </button>
      ))}
    </div>
  );
}
