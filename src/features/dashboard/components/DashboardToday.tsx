import { Link } from "react-router-dom";

import { Can } from "@/features/permissions/components/Can";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { DashboardMetrics } from "@/features/dashboard/dashboard.types";

/** Faixa "Hoje": quanto vendeu hoje, quantas vendas e como foi ontem. */
export function DashboardToday({ metrics }: { metrics: DashboardMetrics }) {
  const { formatCurrency } = useSettings();
  const { today, yesterday } = metrics;

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Hoje</p>
        <p className="mt-1 text-2xl font-bold text-emerald-900">{formatCurrency(today.revenue)}</p>
        <p className="text-sm text-emerald-800">
          {today.orders === 0 ? "Nenhuma venda ainda hoje." : `${today.orders} ${today.orders === 1 ? "venda" : "vendas"}`}
          {" · "}ontem: {formatCurrency(yesterday.revenue)} em {yesterday.orders} {yesterday.orders === 1 ? "venda" : "vendas"}
        </p>
      </div>
      <Can permission="orders.create">
      <div className="flex gap-2">
        <Link to="/pos" className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800">Abrir PDV</Link>
        <Link to="/orders/new" className="rounded-lg border border-emerald-300 bg-white px-4 py-2 text-sm font-medium text-emerald-800 hover:bg-emerald-100">Novo pedido</Link>
      </div>
      </Can>
    </section>
  );
}
