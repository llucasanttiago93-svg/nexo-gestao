import { BarChart3 } from "lucide-react";

import { useSettings } from "@/features/settings/hooks/useSettings";

import type { DreReport } from "@/features/reports/reports.types";

interface DreReportSectionProps {
  dre: DreReport | undefined;
  isLoading: boolean;
}

function DreValue({ label, value, highlight }: { label: string; value: string; highlight?: "positive" | "negative" }) {
  const box = highlight ? (highlight === "positive" ? "bg-emerald-50" : "bg-red-50") : "bg-slate-50";
  const text = highlight ? (highlight === "positive" ? "text-emerald-700" : "text-red-700") : "text-slate-900";

  return (
    <div className={`rounded-lg p-4 ${box}`}>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className={`mt-2 text-lg font-bold ${text}`}>{value}</p>
    </div>
  );
}

function DreLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-sm text-slate-500">{label}</span>
      <span className="text-sm font-semibold text-slate-900">{value}</span>
    </div>
  );
}

/** DRE simplificada: da receita bruta ao resultado líquido. */
export function DreReportSection({ dre, isLoading }: DreReportSectionProps) {
  const { formatCurrency } = useSettings();
  const money = (key: keyof DreReport) => formatCurrency(dre?.[key] ?? 0);

  return (
    <section className="mb-6">
      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100">
              <BarChart3 size={19} className="text-slate-600" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">Lucro do período (DRE)</h2>
              <p className="mt-1 text-sm text-slate-500">
                Quanto entrou com vendas, quanto saiu com custos e despesas, e o que sobrou de lucro.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-24 animate-pulse rounded-lg bg-slate-100" />
            ))
          ) : (
            <>
              <DreValue label="Receita bruta" value={money("revenue")} />
              <DreValue label="Receita líquida" value={money("netRevenue")} />
              <DreValue label="Lucro bruto" value={money("grossProfit")} />
              <DreValue
                label="Resultado líquido"
                value={money("netResult")}
                highlight={(dre?.netResult ?? 0) >= 0 ? "positive" : "negative"}
              />
            </>
          )}
        </div>

        <div className="grid gap-4 border-t border-slate-200 p-5 sm:grid-cols-3">
          <DreLine label="Devoluções" value={money("deductions")} />
          <DreLine label="Custo dos produtos" value={money("costOfGoods")} />
          <DreLine label="Despesas operacionais" value={money("operatingExpenses")} />
        </div>
      </div>
    </section>
  );
}
