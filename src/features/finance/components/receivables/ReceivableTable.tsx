import { CalendarDays, ChevronRight } from "lucide-react";

import { useSettings } from "@/features/settings/hooks/useSettings";
import { ReceivableCardList } from "@/features/finance/components/receivables/ReceivableCardList";
import { ReceivableStatusBadge } from "@/features/finance/components/receivables/ReceivableStatusBadge";
import {
  ReceivableTableEmpty,
  ReceivableTableSkeleton,
} from "@/features/finance/components/receivables/ReceivableTableStates";

import type { AccountReceivable } from "@/features/finance/finance.types";

interface ReceivableTableProps {
  receivables: AccountReceivable[];
  isLoading?: boolean;
  onSelect?: (receivable: AccountReceivable) => void;
}

const HEADER_CELL = "px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500";

interface ReceivableRowProps {
  receivable: AccountReceivable;
  onSelect?: (receivable: AccountReceivable) => void;
}

function ReceivableRow({ receivable, onSelect }: ReceivableRowProps) {
  const { formatCurrency, formatDate } = useSettings();

  return (
    <tr className="cursor-pointer transition hover:bg-gray-50" onClick={() => onSelect?.(receivable)}>
      <td className="px-5 py-4">
        <p className="max-w-[280px] truncate text-sm font-semibold text-gray-900">{receivable.customerName || "Cliente não informado"}</p>
        <p className="mt-0.5 max-w-[280px] truncate text-xs text-gray-500">{receivable.description}</p>
      </td>

      <td className="whitespace-nowrap px-5 py-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <CalendarDays className="h-4 w-4 text-gray-400" />
          <span>{receivable.nextDueDate ? formatDate(receivable.nextDueDate) : "—"}</span>
        </div>
      </td>

      <td className="whitespace-nowrap px-5 py-4 text-right">
        <span className="text-sm font-semibold text-gray-900">{formatCurrency(receivable.totalAmount)}</span>
      </td>

      <td className="px-5 py-4">
        <ReceivableStatusBadge receivable={receivable} />
      </td>

      <td className="px-5 py-4">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onSelect?.(receivable);
            }}
            className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-medium text-gray-600 transition hover:bg-gray-100 hover:text-gray-900"
          >
            Ver detalhes
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </td>
    </tr>
  );
}

export function ReceivableTable({ receivables, isLoading = false, onSelect }: ReceivableTableProps) {
  if (isLoading) {
    return <ReceivableTableSkeleton />;
  }

  if (receivables.length === 0) {
    return <ReceivableTableEmpty />;
  }

  return (
    <>
      <div className="hidden overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                <th className={HEADER_CELL}>Cliente</th>
                <th className={HEADER_CELL}>Vencimento</th>
                <th className={`${HEADER_CELL} text-right`}>Valor</th>
                <th className={HEADER_CELL}>Status</th>
                <th className={`${HEADER_CELL} text-right`}>Ação</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {receivables.map((receivable) => (
                <ReceivableRow key={receivable.id} receivable={receivable} onSelect={onSelect} />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ReceivableCardList receivables={receivables} onSelect={onSelect} />
    </>
  );
}
