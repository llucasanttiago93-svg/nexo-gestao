import { useSettings } from "@/features/settings/hooks/useSettings";

import type { ReorderState } from "@/features/purchases/hooks/useReorderSuggestions";
import type { ReorderSuggestion } from "@/features/purchases/purchases.reorder.rules";

function daysLeftLabel(suggestion: ReorderSuggestion): string {
  if (suggestion.stock <= 0) return "Sem estoque";
  if (suggestion.daysLeft === null) return "Abaixo do mínimo";
  if (suggestion.daysLeft === 0) return "Acaba hoje";
  return `Dura ${suggestion.daysLeft} dia(s)`;
}

/** Um produto por linha: estoque, vendas, quanto dura e quantidade a comprar. */
export function ReorderList({ state }: { state: ReorderState }) {
  const { formatCurrency } = useSettings();

  return (
    <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-sm">
      {state.suggestions.map((suggestion) => {
        const urgent = suggestion.stock <= 0 || (suggestion.daysLeft ?? 99) <= 7;
        return (
          <li key={suggestion.id} className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm">
            <input
              type="checkbox"
              aria-label={`Comprar ${suggestion.name}`}
              className="h-4 w-4"
              checked={!state.unchecked.has(suggestion.id)}
              onChange={() => state.toggle(suggestion.id)}
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-slate-900">{suggestion.name}</p>
              <p className="text-xs text-slate-500">
                Estoque {suggestion.stock} · vendeu {suggestion.sold} · mínimo {suggestion.minStock} · custo {formatCurrency(suggestion.costPrice)}
              </p>
            </div>
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${urgent ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"}`}>
              {daysLeftLabel(suggestion)}
            </span>
            <label className="flex items-center gap-2 text-xs text-slate-500">
              Comprar
              <input
                type="number"
                min={0}
                inputMode="numeric"
                className="w-20 rounded-lg border border-slate-300 px-2 py-1.5 text-right text-sm text-slate-900"
                value={state.quantityOf(suggestion.id, suggestion.suggestedQuantity)}
                onChange={(event) => state.setQuantity(suggestion.id, Math.floor(Number(event.target.value) || 0))}
              />
            </label>
          </li>
        );
      })}
    </ul>
  );
}
