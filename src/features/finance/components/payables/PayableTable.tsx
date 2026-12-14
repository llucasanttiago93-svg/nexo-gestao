import { ArrowRight, CalendarDays } from "lucide-react";

import { useSettings } from "@/features/settings/hooks/useSettings";
import { PayableCardList } from "@/features/finance/components/payables/PayableCardList";
import { PayableStatusBadge } from "@/features/finance/components/payables/PayableStatusBadge";

import type { AccountPayable } from "@/features/finance/finance.types";

interface PayableTableProps {
  payables: AccountPayable[];
  isLoading?: boolean;
  onSelect: (payable: AccountPayable) => void;
}

const HEADER_CELL = "px-6 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500";

function LoadingRows() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, index) => (
        <tr key={index}>
          <td colSpan={5} className="px-6 py-4">
            <div className="h-5 animate-pulse rounded bg-slate-100" />
          </td>
        </tr>
      ))}
    </>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
        <CalendarDays size={22} className="text-slate-400" />
      </div>

      <h3 className="text-sm font-semibold text-slate-900">Nenhuma conta a pagar</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">
        Cadastre contas como aluguel, luz e fornecedores em "+ Nova conta". As compras registradas também aparecem aqui.
      </p>
    </div>
  );
}

function PayableRow({ payable, onSelect }: { payable: AccountPayable; onSelect: PayableTableProps["onSelect"] }) {
  const { formatCurrency, formatDate } = useSettings();

  return (
    <tr onClick={() => onSelect(payable)} className="cursor-pointer transition hover:bg-slate-50">
      <td className="px-6 py-4">
        <div className="font-medium text-slate-900">{payable.description}</div>
        {payable.notes && <div className="mt-0.5 max-w-md truncate text-xs text-slate-500">{payable.notes}</div>}
      </td>

      <td className="px-6 py-4 text-sm text-slate-600">
        {payable.nextDueDate ? formatDate(payable.nextDueDate) : "—"}
      </td>

      <td className="px-6 py-4 text-right text-sm font-semibold text-slate-900">
        {formatCurrency(payable.totalAmount)}
      </td>

      <td className="px-6 py-4 text-center">
        <PayableStatusBadge status={payable.status} dueDate={payable.nextDueDate} />
      </td>

      <td className="px-4 py-4 text-right">
        <ArrowRight size={17} className="text-slate-400" />
      </td>
    </tr>
  );
}

export function PayableTable({ payables, isLoading = false, onSelect }: PayableTableProps) {
  if (!isLoading && payables.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[720px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className={`${HEADER_CELL} text-left`}>Descrição</th>
              <th className={`${HEADER_CELL} text-left`}>Vencimento</th>
              <th className={`${HEADER_CELL} text-right`}>Valor</th>
              <th className={`${HEADER_CELL} text-center`}>Status</th>
              <th className="w-12 px-4 py-3" />
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <LoadingRows />
            ) : (
              payables.map((payable) => <PayableRow key={payable.id} payable={payable} onSelect={onSelect} />)
            )}
          </tbody>
        </table>
      </div>

      <PayableCardList payables={payables} isLoading={isLoading} onSelect={onSelect} />
    </div>
  );
}
