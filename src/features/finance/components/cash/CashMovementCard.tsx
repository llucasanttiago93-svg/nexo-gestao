import { ArrowRight } from "lucide-react";

import { useSettings } from "@/features/settings/hooks/useSettings";
import { CashMovementIcon } from "@/features/finance/components/cash/CashMovementIcon";
import { MOVEMENT_STYLES, type MovementView } from "@/features/finance/components/cash/cash-movement.view";

import type { CashMovement } from "@/features/finance/finance.types";

interface CashMovementCardProps {
  view: MovementView;
  onSelect?: (movement: CashMovement) => void;
}

/** Movimentação em formato de cartão (telas pequenas). */
export function CashMovementCard({ view, onSelect }: CashMovementCardProps) {
  const { formatCurrency, formatDate } = useSettings();
  const { movement, kind } = view;
  const style = MOVEMENT_STYLES[kind];
  const note = view.transferRoute ? "Transferência interna" : movement.notes;

  return (
    <button
      type="button"
      onClick={() => onSelect?.(movement)}
      disabled={!onSelect}
      className="flex w-full items-center gap-4 p-4 text-left transition hover:bg-slate-50 disabled:cursor-default"
    >
      <CashMovementIcon kind={kind} boxClassName="h-10 w-10" size={19} />

      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-slate-900">{view.title}</p>
        <p className="mt-1 text-xs text-slate-500">
          {formatDate(movement.movementDate)} • {view.transferRoute ?? view.accountName}
        </p>
        {note && <p className="mt-1 truncate text-xs text-slate-500">{note}</p>}
        <p className={`mt-1 text-sm font-semibold ${style.text}`}>
          {style.sign}
          {formatCurrency(movement.amount)}
        </p>
      </div>

      {onSelect && <ArrowRight size={18} className="shrink-0 text-slate-400" />}
    </button>
  );
}
