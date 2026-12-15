import { throwIfError } from "@/lib/database-error";
import { fetchAllPages } from "@/lib/fetch-all";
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
  const { data, error } = await fetchAllPages((from, to) =>
    supabase
      .from("orders")
      .select("id, total")
      .eq("organization_id", scope.organizationId)
      .neq("status", "cancelled")
      .gte("created_at", range.start)
      .lt("created_at", range.end)
      .order("id")
      .range(from, to),
  );

  throwIfError(error, errorMessage);

  return data;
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
    // Novos de verdade: quem veio da importação do Bling já era cliente antes.
    query = query.gte("created_at", range.start).lt("created_at", range.end).is("import_ref", null);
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
  // Com mínimo cadastrado, ou zerado e vendido nos últimos 90 dias (sem embalagens e produtos parados).
  void scope;
  const { data, error } = await supabase.rpc("dashboard_low_stock", { p_limit: limit });

  throwIfError(error, "Não foi possível carregar o estoque");

  return data ?? [];
}
