import { fetchAllPages } from "@/lib/fetch-all";
import { supabase } from "@/lib/supabase";

import type { ReportPeriod } from "@/features/reports/reports.types";

export interface ReportReturnRow {
  amount: number | string;
  refund_method: string;
  order_return_items: { product_id: string | null; quantity: number }[];
}

/** Tabela ainda não criada (migração 037 não rodada): relatório segue sem devoluções. */
const MISSING_TABLE = new Set(["42P01", "PGRST205"]);

/** Devoluções registradas no período. */
export async function findReturnsBetween(organizationId: string, period: ReportPeriod): Promise<ReportReturnRow[]> {
  const { data, error } = await fetchAllPages((from, to) =>
    supabase
      .from("order_returns")
      .select("amount, refund_method, order_return_items(product_id, quantity)")
      .eq("organization_id", organizationId)
      .gte("created_at", `${period.startDate}T00:00:00`)
      .lte("created_at", `${period.endDate}T23:59:59`)
      .order("id", { ascending: true })
      .range(from, to),
  );

  if (error && MISSING_TABLE.has(error.code)) return [];
  if (error) throw error;
  return data as ReportReturnRow[];
}
