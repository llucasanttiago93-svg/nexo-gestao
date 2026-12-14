import { Store } from "lucide-react";

import { getSalesChannelLabel } from "@/features/orders/orders.constants";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { SalesChannelReport as SalesChannelRow } from "@/features/reports/reports.channel.rules";

interface SalesChannelReportProps {
  data: SalesChannelRow[];
  isLoading?: boolean;
}

/** Quanto cada canal (loja, WhatsApp, Shopee...) vendeu no período. */
export function SalesChannelReport({ data, isLoading = false }: SalesChannelReportProps) {
  const { formatCurrency } = useSettings();
  const total = data.reduce((sum, row) => sum + row.revenue, 0);

  return (
    <div className="rounded-xl border border-slate-200 bg-white">
      <div className="border-b border-slate-200 p-5">
        <h2 className="text-base font-semibold text-slate-900">Vendas por canal</h2>
        <p className="mt-1 text-sm text-slate-500">Onde as vendas aconteceram: loja, WhatsApp, marketplaces...</p>
      </div>

      {isLoading ? (
        <div className="space-y-3 p-5">{[0, 1, 2].map((index) => <div key={index} className="h-14 animate-pulse rounded-lg bg-slate-100" />)}</div>
      ) : data.length === 0 ? (
        <div className="flex min-h-48 items-center justify-center px-5 text-sm text-slate-500">Nenhuma venda encontrada.</div>
      ) : (
        <div className="divide-y divide-slate-100">
          {data.map((row) => (
            <div key={row.channel} className="flex items-center gap-4 px-5 py-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                <Store size={18} className="text-slate-600" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-900">{getSalesChannelLabel(row.channel)}</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {row.orders} pedido{row.orders !== 1 ? "s" : ""}
                  {total > 0 && ` · ${Math.round((row.revenue / total) * 100)}% do total`}
                </p>
              </div>
              <p className="text-sm font-semibold text-slate-900">{formatCurrency(row.revenue)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
