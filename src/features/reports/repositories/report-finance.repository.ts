import { fetchAllPages, fetchByIds } from "@/lib/fetch-all";
import { supabase } from "@/lib/supabase";

import type { ReportPeriod } from "@/features/reports/reports.types";

export interface ReportReceivableRow {
  id: string;
  order_id: string | null;
  total_amount: number | string;
  status: string;
}

export interface ReportInstallmentRow {
  receivable_id: string;
  amount: number | string;
  paid_amount: number | string;
  status: string;
}

export interface ReportPayableRow {
  amount: number | string;
  paid_amount: number | string;
  status: string;
}

export interface ReportMovementRow {
  movement_date: string;
  type: string;
  amount: number | string;
  transfer_id: string | null;
}

export async function findReceivablesByOrders(orderIds: string[]): Promise<ReportReceivableRow[]> {
  const { data, error } = await fetchByIds(orderIds, (chunk, from, to) =>
    supabase
      .from("accounts_receivable")
      .select("id, order_id, total_amount, status")
      .in("order_id", chunk)
      .order("id")
      .range(from, to),
  );

  if (error) throw error;

  return data as ReportReceivableRow[];
}

export async function findInstallmentsByReceivables(receivableIds: string[]): Promise<ReportInstallmentRow[]> {
  const { data, error } = await fetchByIds(receivableIds, (chunk, from, to) =>
    supabase
      .from("accounts_receivable_installments")
      .select("receivable_id, amount, paid_amount, status")
      .in("receivable_id", chunk)
      .order("id")
      .range(from, to),
  );

  if (error) throw error;

  return data as ReportInstallmentRow[];
}

/**
 * Parcelas de contas a pagar que vencem no período. Pelo vencimento, e não pela data de cadastro:
 * contas trazidas de outro sistema (Bling) foram cadastradas todas no mesmo dia.
 */
export async function findPayablesDueBetween(
  organizationId: string,
  period: ReportPeriod,
): Promise<ReportPayableRow[]> {
  const { data, error } = await fetchAllPages((from, to) =>
    supabase
      .from("accounts_payable_installments")
      .select("amount, paid_amount, status")
      .eq("organization_id", organizationId)
      .gte("due_date", period.startDate)
      .lte("due_date", period.endDate)
      .order("id")
      .range(from, to),
  );

  if (error) throw error;

  return data as ReportPayableRow[];
}

/** Movimentações concluídas do período, sem transferências entre contas. */
export async function findCompletedMovementsBetween(
  organizationId: string,
  period: ReportPeriod,
): Promise<ReportMovementRow[]> {
  const { data, error } = await fetchAllPages((from, to) =>
    supabase
      .from("cash_movements")
      .select("movement_date, type, amount, transfer_id")
      .eq("organization_id", organizationId)
      .gte("movement_date", period.startDate)
      .lte("movement_date", period.endDate)
      .eq("status", "completed")
      .is("transfer_id", null)
      .order("movement_date", { ascending: true })
      .order("id")
      .range(from, to),
  );

  if (error) throw error;

  return data as ReportMovementRow[];
}
