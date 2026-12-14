import { supabase } from "@/lib/supabase";

import type { ReportFilters } from "@/features/reports/reports.types";

export interface ReportOrderRow {
  id: string;
  customer_id: string | null;
  payment_method: string | null;
  sales_channel?: string | null;
  total: number | string;
  discount: number | string;
  shipping: number | string;
  created_at: string;
  status: string;
  payment_status: string;
  /** Formas da venda dividida (PDV); vazio nos pedidos com uma forma só. */
  order_payments?: { method: string; amount: number | string }[] | null;
}

export interface ReportOrderItemRow {
  order_id: string;
  product_id: string | null;
  product_name: string;
  sku: string | null;
  quantity: number;
  unit_price: number | string;
  total_price: number | string;
}

export interface CustomerNameRow {
  id: string;
  name: string;
}

/** Pedidos não cancelados do período, com os filtros de cliente e forma de pagamento. */
export async function findReportOrders(
  organizationId: string,
  filters: ReportFilters,
): Promise<ReportOrderRow[]> {
  let query = supabase
    .from("orders")
    .select("id, customer_id, payment_method, sales_channel, total, discount, shipping, created_at, status, payment_status, order_payments(method, amount)")
    .eq("organization_id", organizationId)
    .gte("created_at", `${filters.startDate}T00:00:00`)
    .lte("created_at", `${filters.endDate}T23:59:59`)
    .neq("status", "cancelled")
    .order("created_at", { ascending: true });

  if (filters.customerId) query = query.eq("customer_id", filters.customerId);
  if (filters.paymentMethod) query = query.eq("payment_method", filters.paymentMethod);

  const { data, error } = await query;
  if (error) throw error;

  return (data ?? []) as ReportOrderRow[];
}

export async function findOrderItemsByOrders(orderIds: string[]): Promise<ReportOrderItemRow[]> {
  if (orderIds.length === 0) return [];

  const { data, error } = await supabase
    .from("order_items")
    .select("order_id, product_id, product_name, sku, quantity, unit_price, total_price")
    .in("order_id", orderIds);

  if (error) throw error;

  return (data ?? []) as ReportOrderItemRow[];
}

export async function findCustomerNames(customerIds: string[]): Promise<CustomerNameRow[]> {
  if (customerIds.length === 0) return [];

  const { data, error } = await supabase.from("customers").select("id, name").in("id", customerIds);

  if (error) throw error;

  return (data ?? []) as CustomerNameRow[];
}
