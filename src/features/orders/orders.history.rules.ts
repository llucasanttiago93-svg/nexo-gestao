import type { OrderStatus } from "@/features/orders/orders.types";

export interface CustomerOrderSummaryRow {
  id: string;
  orderNumber: number;
  status: OrderStatus;
  total: number;
  createdAt: string;
}

export interface CustomerOrderSummary {
  orderCount: number;
  totalSpent: number;
  averageTicket: number;
  lastOrderAt: string | null;
  /** Dias desde a última compra; null se nunca comprou. */
  daysSinceLastOrder: number | null;
}

/** Resumo das compras do cliente (pedidos cancelados não contam). */
export function summarizeCustomerOrders(orders: CustomerOrderSummaryRow[], now: Date = new Date()): CustomerOrderSummary {
  const valid = orders.filter((order) => order.status !== "cancelled");
  const totalSpent = Math.round(valid.reduce((total, order) => total + order.total, 0) * 100) / 100;
  const lastOrderAt = valid.map((order) => order.createdAt).sort().at(-1) ?? null;

  return {
    orderCount: valid.length,
    totalSpent,
    averageTicket: valid.length > 0 ? Math.round((totalSpent / valid.length) * 100) / 100 : 0,
    lastOrderAt,
    daysSinceLastOrder: lastOrderAt ? Math.max(0, Math.floor((now.getTime() - Date.parse(lastOrderAt)) / 86_400_000)) : null,
  };
}
