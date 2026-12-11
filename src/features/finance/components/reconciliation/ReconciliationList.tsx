import { useSettings } from "@/features/settings/hooks/useSettings";

import type { ReconciliationLine } from "@/features/finance/finance.reconciliation.rules";

interface ReconciliationListProps {
  lines: ReconciliationLine[];
  skipped: Set<string>;
  onToggle: (entryId: string) => void;
}

/** Cada linha do extrato, dizendo se já está no caixa ou se falta lançar. */
export function ReconciliationList({ lines, skipped, onToggle }: ReconciliationListProps) {
  const { formatCurrency, formatDate } = useSettings();

  return (
    <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-sm">
      {lines.map(({ entry, movementId }) => {
        const missing = movementId === null;
        return (
          <li key={entry.id} className="flex items-center gap-3 px-4 py-3 text-sm">
            {missing ? (
              <input
                type="checkbox"
                aria-label={`Lançar ${entry.description}`}
                className="h-4 w-4"
                checked={!skipped.has(entry.id)}
                onChange={() => onToggle(entry.id)}
              />
            ) : (
              <span className="h-4 w-4" />
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-slate-900">{entry.description}</p>
              <p className="text-xs text-slate-500">
                {formatDate(entry.date)} · {missing ? "Falta lançar no caixa" : "Já está no caixa"}
              </p>
            </div>
            <span className={`whitespace-nowrap font-semibold ${entry.amount > 0 ? "text-green-700" : "text-red-700"}`}>
              {entry.amount > 0 ? "+" : "−"} {formatCurrency(Math.abs(entry.amount))}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
