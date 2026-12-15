import { ChevronLeft, ChevronRight } from "lucide-react";

import { formatMonthYear, getLocalToday, shiftMonth, type DatePeriod } from "@/utils/date-range";

const FIELD = "h-10 min-w-0 rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-text-primary)] outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const MODES: { value: DatePeriod["kind"]; label: string }[] = [
  { value: "all", label: "Qualquer data" },
  { value: "today", label: "Hoje" },
  { value: "month", label: "Um mês" },
  { value: "range", label: "Escolher datas" },
];

/** Novo período ao trocar o modo: mês atual, ou do dia 1 do ano até hoje. */
function startPeriod(kind: DatePeriod["kind"]): DatePeriod {
  const now = new Date();
  const today = getLocalToday(now);
  if (kind === "month") return { kind, year: now.getFullYear(), month: now.getMonth() };
  if (kind === "range") return { kind, from: `${today.slice(0, 4)}-01-01`, to: today };
  return { kind };
}

/** Período da lista: qualquer data, hoje, um mês (com setas) ou de uma data até outra. */
export function OrderPeriodFilter({ value, onChange }: { value: DatePeriod; onChange: (period: DatePeriod) => void }) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <select aria-label="Período" value={value.kind} className={`${FIELD} w-full sm:w-auto`} onChange={(event) => onChange(startPeriod(event.target.value as DatePeriod["kind"]))}>
        {MODES.map((mode) => <option key={mode.value} value={mode.value}>{mode.label}</option>)}
      </select>

      {value.kind === "month" && (
        <div className="flex h-10 items-center justify-between rounded-lg border border-[var(--color-border)] bg-white">
          <button type="button" aria-label="Mês anterior" className="px-2 text-slate-500 hover:text-slate-900"
            onClick={() => onChange({ kind: "month", ...shiftMonth(value.year, value.month, -1) })}>
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-36 text-center text-sm capitalize">{formatMonthYear(value.year, value.month)}</span>
          <button type="button" aria-label="Mês seguinte" className="px-2 text-slate-500 hover:text-slate-900"
            onClick={() => onChange({ kind: "month", ...shiftMonth(value.year, value.month, 1) })}>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {value.kind === "range" && (
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-sm text-slate-500 sm:flex">
          <input type="date" aria-label="De" value={value.from} className={FIELD} onChange={(event) => event.target.value && onChange({ ...value, from: event.target.value })} />
          até
          <input type="date" aria-label="Até" value={value.to} className={FIELD} onChange={(event) => event.target.value && onChange({ ...value, to: event.target.value })} />
        </div>
      )}
    </div>
  );
}
