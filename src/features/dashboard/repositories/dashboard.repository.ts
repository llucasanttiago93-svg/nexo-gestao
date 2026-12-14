import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";

import type { TenantScope } from "@/features/organization/organization.types";
import type { DateRange } from "@/utils/date-range";

export interface OrderTotalRow {
  total: number | string;
}

export interface RecentOrderRow {
  id: string;
  order_number: number;
  total: number | string;
  status: string;
  created_at: string;
  customers: { name: string } | { name: string }[] | null;
}

export interface StockRow {
  id: string;
  name: string;
  stock: number;
  min_stock: number;
}

export async function findOrderTotalsInRange(
  scope: TenantScope,
  range: DateRange,
  errorMessage: string,
): Promise<OrderTotalRow[]> {
  const { data, error } = await supabase
    .from("orders")
    .select("id, total")
    .eq("organization_id", scope.organizationId)
    .neq("status", "cancelled")
    .gte("created_at", range.start)
    .lt("created_at", range.end);

  throwIfError(error, errorMessage);

  return data ?? [];
}

export async function countCustomers(
  scope: TenantScope,
  range?: DateRange,
): Promise<number> {
  let query = supabase
    .from("customers")
    .select("id", { count: "exact", head: true })
    .eq("organization_id", scope.organizationId);

  if (range) {
    query = query.gte("created_at", range.start).lt("created_at", range.end);
  }

  const { count, error } = await query;

  throwIfError(error, "Não foi possível carregar os clientes");

  return count ?? 0;
}

export async function findRecentOrders(
  scope: TenantScope,
  limit: number,
): Promise<RecentOrderRow[]> {
  const { data, error } = await supabase
    .from("orders")
    .select(`
      id,
      order_number,
      total,
      status,
      created_at,
      customers (
        name
      )
    `)
    .eq("organization_id", scope.organizationId)
    .order("created_at", { ascending: false })
    .limit(limit);

  throwIfError(error, "Não foi possível carregar os pedidos recentes");

  return (data ?? []) as RecentOrderRow[];
}

export async function findLowestStockProducts(
  scope: TenantScope,
  limit: number,
): Promise<StockRow[]> {
  const { data, error } = await supabase
    .from("products")
    .select("id, name, stock, min_stock")
    .eq("organization_id", scope.organizationId)
    .eq("has_variations", false)
    .eq("status", "active")
    .order("stock", { ascending: true })
    .limit(limit);

  throwIfError(error, "Não foi possível carregar o estoque");

  return data ?? [];
}
