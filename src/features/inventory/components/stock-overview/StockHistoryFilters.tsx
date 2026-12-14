import { Search } from "lucide-react";

import { MOVEMENT_LABELS } from "@/features/inventory/inventory.rules";
import { PERIOD_OPTIONS, type PeriodKey } from "@/utils/date-range";

import type { StockHistoryFilters as Filters, StockMovementType } from "@/features/inventory/inventory.types";

interface StockHistoryFiltersProps {
  filters: Filters;
  hasFilters: boolean;
  onChange: (changes: Partial<Filters>) => void;
  onClear: () => void;
}

const FIELD = "h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
const TYPES = Object.entries(MOVEMENT_LABELS) as [StockMovementType, string][];

export function StockHistoryFilters({ filters, hasFilters, onChange, onClear }: StockHistoryFiltersProps) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
      <label className="relative block sm:min-w-64 sm:flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
        <input
          value={filters.search}
          onChange={(event) => onChange({ search: event.target.value })}
          placeholder="Produto: nome, código ou código de barras"
          aria-label="Buscar produto"
          className={`${FIELD} w-full pl-9`}
        />
      </label>

      <select aria-label="Tipo de movimento" value={filters.type} onChange={(event) => onChange({ type: event.target.value as Filters["type"] })} className={FIELD}>
        <option value="">Todas as entradas e saídas</option>
        {TYPES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>

      <select aria-label="Período" value={filters.period} onChange={(event) => onChange({ period: event.target.value as PeriodKey })} className={FIELD}>
        {PERIOD_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>

      {hasFilters && (
        <button type="button" onClick={onClear} className="h-10 px-2 text-sm font-medium text-blue-600 hover:underline">
          Limpar filtros
        </button>
      )}
    </div>
  );
}
