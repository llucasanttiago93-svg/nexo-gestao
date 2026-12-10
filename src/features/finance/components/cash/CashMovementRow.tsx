import { ArrowRight } from "lucide-react";

import { useSettings } from "@/features/settings/hooks/useSettings";
import { CashMovementIcon } from "@/features/finance/components/cash/CashMovementIcon";
import { MOVEMENT_STYLES, type MovementView } from "@/features/finance/components/cash/cash-movement.view";

import type { CashMovement } from "@/features/finance/finance.types";

interface CashMovementRowProps {
  view: MovementView;
  onSelect?: (movement: CashMovement) => void;
}

/** Linha da tabela de movimentações (telas médias e grandes). */
export function CashMovementRow({ view, onSelect }: CashMovementRowProps) {
  const { formatCurrency, formatDate } = useSettings();
  const { movement, kind } = view;
  const style = MOVEMENT_STYLES[kind];
  const subtitle = view.transferRoute ?? movement.notes;

  return (
    <tr
      onClick={() => onSelect?.(movement)}
      className={`transition ${onSelect ? "cursor-pointer hover:bg-slate-50" : ""}`}
    >
      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">{formatDate(movement.movementDate)}</td>

      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          <CashMovementIcon kind={kind} boxClassName="h-9 w-9" size={18} />

          <div className="min-w-0">
            <p className="truncate font-medium text-slate-900">{view.title}</p>
            {subtitle && (
              <p className={`mt-0.5 truncate text-xs text-slate-500 ${view.transferRoute ? "" : "max-w-md"}`}>
                {subtitle}
              </p>
            )}
          </div>
        </div>
      </td>

      <td className="px-6 py-4 text-sm text-slate-600">{view.accountName}</td>

      <td className={`px-6 py-4 text-right text-sm font-semibold ${style.text}`}>
        {style.sign}
        {formatCurrency(movement.amount)}
      </td>

      <td className="px-4 py-4 text-right">{onSelect && <ArrowRight size={17} className="text-slate-400" />}</td>
    </tr>
  );
}
