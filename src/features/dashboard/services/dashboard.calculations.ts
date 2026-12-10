import type {
  OrderTotalRow,
  RecentOrderRow,
  StockRow,
} from "@/features/dashboard/repositories/dashboard.repository";
import type {
  DashboardOrder,
  DashboardProduct,
} from "@/features/dashboard/dashboard.types";

export interface OrderSummary {
  revenue: number;
  orders: number;
  averageTicket: number;
}

export function sumRevenue(orders: OrderTotalRow[]): number {
  return orders.reduce((sum, order) => sum + Number(order.total), 0);
}

/** Faturamento, quantidade de pedidos e ticket médio de um período. */
export function summarizeOrders(orders: OrderTotalRow[]): OrderSummary {
  const revenue = sumRevenue(orders);
  const count = orders.length;

  return {
    revenue,
    orders: count,
    averageTicket: count > 0 ? revenue / count : 0,
  };
}

export function toDashboardOrder(order: RecentOrderRow): DashboardOrder {
  const customer = Array.isArray(order.customers)
    ? order.customers[0]
    : order.customers;

  return {
    id: order.id,
    orderNumber: order.order_number,
    customerName: customer?.name ?? "Cliente",
    total: Number(order.total),
    status: order.status,
    createdAt: order.created_at,
  };
}

/** Mantém só os produtos com estoque igual ou abaixo do mínimo. */
export function selectLowStock(products: StockRow[]): DashboardProduct[] {
  return products
    .filter((product) => product.stock <= product.min_stock)
    .map((product) => ({
      id: product.id,
      name: product.name,
      stock: product.stock,
      minStock: product.min_stock,
    }));
}
