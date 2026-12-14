import { Link } from "react-router-dom";

import { useSettings } from "@/features/settings/hooks/useSettings";

import type { StockSummary } from "@/features/inventory/inventory.types";

interface CardProps {
  label: string;
  value: string;
  hint: string;
  to?: string;
  tone?: "default" | "warning" | "danger";
}

const TONES = {
  default: "text-slate-900",
  warning: "text-amber-600",
  danger: "text-red-600",
};

function SummaryCard({ label, value, hint, to, tone = "default" }: CardProps) {
  const body = (
    <>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className={`mt-1 text-xl font-semibold ${TONES[tone]}`}>{value}</p>
      <p className="mt-1 text-xs text-slate-500">{hint}</p>
    </>
  );
  const box = "block rounded-xl border border-slate-200 bg-white p-4 shadow-sm";

  return to ? <Link to={to} className={`${box} transition hover:border-blue-300`}>{body}</Link> : <div className={box}>{body}</div>;
}

/** Números do estoque agora: quanto tem, quanto vale e o que precisa de atenção. */
export function StockSummaryCards({ summary }: { summary: StockSummary }) {
  const { formatCurrency } = useSettings();
  const profit = summary.saleValue - summary.costValue;

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
      <SummaryCard label="Unidades em estoque" value={summary.units.toLocaleString("pt-BR")} hint={`${summary.productsCount} produtos ativos`} />
      <SummaryCard label="Valor pelo custo" value={formatCurrency(summary.costValue)} hint="Quanto você pagou pelo que tem" />
      <SummaryCard label="Valor de venda" value={formatCurrency(summary.saleValue)} hint={`Lucro possível: ${formatCurrency(profit)}`} />
      <SummaryCard
        label="Zerados"
        value={String(summary.outCount)}
        hint="Ver quais são"
        to="/products?stock=out"
        tone={summary.outCount > 0 ? "danger" : "default"}
      />
      <SummaryCard
        label="No mínimo ou abaixo"
        value={String(summary.lowCount)}
        hint="Ver o que comprar"
        to="/purchases/reorder"
        tone={summary.lowCount > 0 ? "warning" : "default"}
      />
    </div>
  );
}
