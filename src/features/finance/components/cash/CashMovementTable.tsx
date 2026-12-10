import { CalendarDays } from "lucide-react";

import { CashMovementCard } from "@/features/finance/components/cash/CashMovementCard";
import { CashMovementRow } from "@/features/finance/components/cash/CashMovementRow";
import {
  collapseTransfers,
  describeMovement,
  type AccountOption,
} from "@/features/finance/components/cash/cash-movement.view";

import type { CashMovement } from "@/features/finance/finance.types";

interface CashMovementTableProps {
  movements: CashMovement[];
  accounts: AccountOption[];
  isLoading?: boolean;
  onSelect?: (movement: CashMovement) => void;
}

const HEADER_CELL = "px-6 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500";

function LoadingRows() {
  return (
    <>
      {Array.from({ length: 6 }).map((_, index) => (
        <tr key={index}>
          <td colSpan={5} className="px-6 py-4">
            <div className="h-5 animate-pulse rounded bg-slate-100" />
          </td>
        </tr>
      ))}
    </>
  );
}

function LoadingCards() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} className="p-4">
          <div className="h-20 animate-pulse rounded-lg bg-slate-100" />
        </div>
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

      <h3 className="text-sm font-semibold text-slate-900">Nenhuma movimentação encontrada</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">As entradas e saídas do caixa aparecerão aqui.</p>
    </div>
  );
}

export function CashMovementTable({ movements, accounts, isLoading = false, onSelect }: CashMovementTableProps) {
  if (!isLoading && movements.length === 0) {
    return <EmptyState />;
  }

  const views = collapseTransfers(movements).map((movement) => describeMovement(movement, movements, accounts));

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[780px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className={`${HEADER_CELL} text-left`}>Data</th>
              <th className={`${HEADER_CELL} text-left`}>Descrição</th>
              <th className={`${HEADER_CELL} text-left`}>Conta</th>
              <th className={`${HEADER_CELL} text-right`}>Valor</th>
              <th className="w-12 px-4 py-3" />
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <LoadingRows />
            ) : (
              views.map((view) => <CashMovementRow key={view.movement.id} view={view} onSelect={onSelect} />)
            )}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-slate-100 md:hidden">
        {isLoading ? (
          <LoadingCards />
        ) : (
          views.map((view) => <CashMovementCard key={view.movement.id} view={view} onSelect={onSelect} />)
        )}
      </div>
    </div>
  );
}
