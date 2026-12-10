import { BarChart3, CalendarDays, Download } from "lucide-react";

const BUTTON =
  "inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50";

export function ReportsHeader({ onResetPeriod }: { onResetPeriod: () => void }) {
  return (
    <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <BarChart3 size={16} />
          <span>Relatórios</span>
        </div>

        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Relatórios</h1>
        <p className="mt-1 text-sm text-slate-500">Analise o desempenho financeiro e comercial do seu negócio.</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={onResetPeriod} className={BUTTON}>
          <CalendarDays size={16} />
          Período atual
        </button>

        <button type="button" className={BUTTON}>
          <Download size={16} />
          Exportar
        </button>
      </div>
    </div>
  );
}
