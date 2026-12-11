import { supabase } from "@/lib/supabase";
import { fetchAllPages } from "@/lib/fetch-all-pages";

import type { CustomerOrderSummaryRow } from "@/features/orders/orders.history.rules";

interface CustomerOrderRow {
  id: string;
  order_number: number;
  status: CustomerOrderSummaryRow["status"];
  total: number | string;
  created_at: string;
}

/** Todos os pedidos de um cliente, do mais novo para o mais antigo. */
export async function findCustomerOrders(organizationId: string, customerId: string): Promise<CustomerOrderSummaryRow[]> {
  const rows = await fetchAllPages<CustomerOrderRow>(
    (from, to) =>
      supabase
        .from("orders")
        .select("id, order_number, status, total, created_at")
        .eq("organization_id", organizationId)
        .eq("customer_id", customerId)
        .order("created_at", { ascending: false })
        .range(from, to),
    "Não foi possível carregar os pedidos do cliente.",
  );

  return rows.map((row) => ({
    id: row.id,
    orderNumber: row.order_number,
    status: row.status,
    total: Number(row.total),
    createdAt: row.created_at,
  }));
}
