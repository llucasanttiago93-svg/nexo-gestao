import { useState } from "react";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { PERIOD_PRESETS, formatMonthYear, monthSelection, shiftMonth, type PeriodSelection } from "@/utils/period";

const FIELD = "h-10 w-full min-w-0 rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
const SECTION_TITLE = "text-xs font-semibold uppercase tracking-wide text-slate-400";

interface PeriodPickerPanelProps {
  value: PeriodSelection;
  onSelect: (selection: PeriodSelection) => void;
  onPreset: (preset: (typeof PERIOD_PRESETS)[number]["value"]) => void;
}

/** Conteúdo do seletor: atalhos, um mês com setas e datas à escolha. */
export function PeriodPickerPanel({ value, onSelect, onPreset }: PeriodPickerPanelProps) {
  const start = new Date(`${value.from}T12:00:00`);
  const [month, setMonth] = useState({ year: start.getFullYear(), month: start.getMonth() });
  const [range, setRange] = useState({ from: value.from, to: value.to });

  return (
    <div className="grid gap-4 sm:grid-cols-[10rem_minmax(0,1fr)]">
      <div>
        <p className={SECTION_TITLE}>Atalhos</p>
        <ul className="mt-2 grid grid-cols-2 gap-1 sm:grid-cols-1">
          {PERIOD_PRESETS.map((preset) => (
            <li key={preset.value}>
              <button type="button" onClick={() => onPreset(preset.value)}
                className={`w-full rounded-lg px-3 py-2 text-left text-sm transition ${value.preset === preset.value ? "bg-blue-50 font-semibold text-blue-700" : "text-slate-700 hover:bg-slate-50"}`}>
                {preset.label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-4 sm:border-l sm:border-slate-100 sm:pl-4">
        <div>
          <p className={SECTION_TITLE}>Um mês</p>
          <div className="mt-2 flex items-center gap-2">
            <div className="flex h-10 flex-1 items-center justify-between rounded-lg border border-[var(--color-border)]">
              <button type="button" aria-label="Mês anterior" className="px-2 text-slate-500 hover:text-slate-900" onClick={() => setMonth(shiftMonth(month.year, month.month, -1))}>
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-sm capitalize">{formatMonthYear(month.year, month.month)}</span>
              <button type="button" aria-label="Mês seguinte" className="px-2 text-slate-500 hover:text-slate-900" onClick={() => setMonth(shiftMonth(month.year, month.month, 1))}>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <button type="button" onClick={() => onSelect(monthSelection(month.year, month.month))}
              className="h-10 shrink-0 rounded-lg bg-blue-600 px-3 text-sm font-medium text-white hover:bg-blue-700">
              Ver mês
            </button>
          </div>
        </div>

        <div>
          <p className={SECTION_TITLE}>Escolher datas</p>
          <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 text-sm text-slate-500">
            <input type="date" aria-label="De" value={range.from} className={FIELD} onChange={(event) => setRange({ ...range, from: event.target.value })} />
            até
            <input type="date" aria-label="Até" value={range.to} className={FIELD} onChange={(event) => setRange({ ...range, to: event.target.value })} />
          </div>
          <button type="button" disabled={!range.from || !range.to} onClick={() => onSelect(range)}
            className="mt-2 h-10 w-full rounded-lg border border-blue-200 text-sm font-medium text-blue-700 hover:bg-blue-50 disabled:opacity-50">
            Aplicar datas
          </button>
        </div>
      </div>
    </div>
  );
}
