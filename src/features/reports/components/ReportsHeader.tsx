import { BarChart3, CalendarDays, Download } from "lucide-react";

const BUTTON =
  "inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50";

interface ReportsHeaderProps {
  onResetPeriod: () => void;
  onExport: () => void;
  canExport: boolean;
}

export function ReportsHeader({ onResetPeriod, onExport, canExport }: ReportsHeaderProps) {
  return (
    <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <BarChart3 size={16} />
          <span>Relatórios</span>
        </div>

        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Relatórios</h1>
        <p className="mt-1 text-sm text-slate-500">Vendas, produtos, clientes e resultado no período que você escolher.</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={onResetPeriod} className={BUTTON}>
          <CalendarDays size={16} />
          Período atual
        </button>

        <button type="button" onClick={onExport} disabled={!canExport} className={`${BUTTON} disabled:cursor-not-allowed disabled:opacity-50`}>
          <Download size={16} />
          Exportar
        </button>
      </div>
    </div>
  );
}
