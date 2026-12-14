import { classifyAbc } from "@/features/reports/reports.abc.rules";
/**
 * Agrupamentos de vendas dos relatórios (produtos, clientes, categorias e formas de
 * pagamento): funções puras, sem banco e sem React.
 */
import { sortByRevenueDesc, toNumber } from "@/features/reports/services/reports.calculations";

import type {
  ReportOrderItemRow,
  ReportOrderRow,
} from "@/features/reports/repositories/report-orders.repository";
import type {
  CategorySalesReport,
  CustomerSalesReport,
  PaymentMethodReport,
  ProductSalesReport,
} from "@/features/reports/reports.types";

const WITHOUT_CATEGORY = "without-category";

export function groupProductSales(
  items: ReportOrderItemRow[],
  costByProduct: Map<string, number>,
): ProductSalesReport[] {
  const grouped = new Map<string, Omit<ProductSalesReport, "abcClass">>();

  for (const item of items) {
    const key = item.product_id ?? item.product_name;
    const costPrice = item.product_id ? costByProduct.get(item.product_id) ?? 0 : 0;
    const current = grouped.get(key) ?? {
      productId: item.product_id ?? "",
      productName: item.product_name,
      sku: item.sku,
      quantity: 0,
      revenue: 0,
      cost: 0,
      grossProfit: 0,
      margin: 0,
    };

    current.quantity += item.quantity;
    current.revenue += toNumber(item.total_price);
    current.cost += costPrice * item.quantity;
    current.grossProfit = current.revenue - current.cost;
    current.margin = current.revenue > 0 ? (current.grossProfit / current.revenue) * 100 : 0;
    grouped.set(key, current);
  }

  return classifyAbc(sortByRevenueDesc(grouped.values()));
}

export function groupCustomerSales(
  orders: ReportOrderRow[],
  customerNames: Map<string, string>,
): CustomerSalesReport[] {
  const grouped = new Map<string, CustomerSalesReport>();

  for (const order of orders) {
    if (!order.customer_id) continue;

    const key = order.customer_id;
    const current = grouped.get(key) ?? {
      customerId: key,
      customerName: customerNames.get(key) ?? "Cliente não identificado",
      orders: 0,
      revenue: 0,
    };
    current.orders += 1;
    current.revenue += toNumber(order.total);
    grouped.set(key, current);
  }

  return sortByRevenueDesc(grouped.values());
}

interface ProductCategory {
  categoryId: string | null;
  categoryName: string | null;
}

/** Faturamento por categoria; "pedidos" conta pedidos distintos com itens da categoria. */
export function groupCategorySales(
  items: ReportOrderItemRow[],
  categoryByProduct: Map<string, ProductCategory>,
): CategorySalesReport[] {
  const grouped = new Map<string, CategorySalesReport>();
  const ordersByCategory = new Map<string, Set<string>>();

  for (const item of items) {
    if (!item.product_id) continue;

    const product = categoryByProduct.get(item.product_id);
    const categoryId = product?.categoryId ?? null;
    const key = categoryId ?? WITHOUT_CATEGORY;
    const current = grouped.get(key) ?? {
      categoryId,
      categoryName: product?.categoryName ?? "Sem categoria",
      orders: 0,
      revenue: 0,
    };
    current.revenue += toNumber(item.total_price);
    grouped.set(key, current);

    const orderIds = ordersByCategory.get(key) ?? new Set<string>();
    orderIds.add(item.order_id);
    ordersByCategory.set(key, orderIds);
  }

  for (const [key, orderIds] of ordersByCategory) {
    const current = grouped.get(key);
    if (current) current.orders = orderIds.size;
  }

  return sortByRevenueDesc(grouped.values());
}

/** Partes da venda por forma: a venda dividida conta em cada forma usada, com o valor de cada parte. */
export function paymentParts(order: ReportOrderRow): { method: string; amount: number }[] {
  const parts = order.order_payments ?? [];
  if (parts.length > 1) return parts.map((part) => ({ method: part.method, amount: toNumber(part.amount) }));
  return [{ method: order.payment_method?.trim() || "Não informado", amount: toNumber(order.total) }];
}

export function groupPaymentMethods(orders: ReportOrderRow[]): PaymentMethodReport[] {
  const grouped = new Map<string, PaymentMethodReport>();

  for (const order of orders) {
    for (const part of paymentParts(order)) {
      const current = grouped.get(part.method) ?? { paymentMethod: part.method, orders: 0, revenue: 0 };
      current.orders += 1;
      current.revenue += part.amount;
      grouped.set(part.method, current);
    }
  }

  return sortByRevenueDesc(grouped.values());
}

/** Custo dos produtos vendidos (custo atual do produto × quantidade). */
export function calculateCostOfGoods(items: ReportOrderItemRow[], costByProduct: Map<string, number>): number {
  return items.reduce((total, item) => {
    if (!item.product_id) return total;
    return total + (costByProduct.get(item.product_id) ?? 0) * item.quantity;
  }, 0);
}
