import type { ReportOrderRow } from "@/features/reports/repositories/report-orders.repository";

export interface SalesChannelReport {
  /** Código do canal ("store", "shopee"...) ou "" quando a venda não diz. */
  channel: string;
  orders: number;
  revenue: number;
}

/** Vendas agrupadas por canal, do que mais vendeu para o que menos vendeu. */
export function groupSalesChannels(orders: Pick<ReportOrderRow, "sales_channel" | "total">[]): SalesChannelReport[] {
  const grouped = new Map<string, SalesChannelReport>();
  for (const order of orders) {
    const channel = order.sales_channel ?? "";
    const current = grouped.get(channel) ?? { channel, orders: 0, revenue: 0 };
    current.orders += 1;
    current.revenue += Number(order.total) || 0;
    grouped.set(channel, current);
  }
  return [...grouped.values()].sort((a, b) => b.revenue - a.revenue);
}
