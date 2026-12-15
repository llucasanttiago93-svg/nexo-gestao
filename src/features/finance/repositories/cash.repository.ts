import { fetchAllPages } from "@/lib/fetch-all";
import { supabase } from "@/lib/supabase";

import {
  mapCashMovement,
  type CashMovementRow,
} from "@/features/finance/repositories/finance.mapper";

import type { InstallmentBalance } from "@/features/finance/finance.rules";
import type {
  CashMovementListParams,
} from "@/features/finance/finance.inputs";
import type { TenantScope } from "@/features/organization/organization.types";

export interface MovementTotalRow {
  type: string;
  amount: number | string;
  transfer_id: string | null;
  movement_date?: string;
}

type MovementFilters = Omit<CashMovementListParams, "page" | "pageSize"> & {
  from: number;
  to: number;
};

export async function findCashMovementsPage(scope: TenantScope, filters: MovementFilters) {
  let query = supabase
    .from("cash_movements")
    .select("*", { count: "exact" })
    .eq("organization_id", scope.organizationId)
    .order("movement_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (filters.type) query = query.eq("type", filters.type);
  if (filters.accountId) query = query.eq("financial_account_id", filters.accountId);
  if (filters.startDate) query = query.gte("movement_date", filters.startDate);
  if (filters.endDate) query = query.lte("movement_date", filters.endDate);

  const { data, error, count } = await query.range(filters.from, filters.to);

  if (error) throw error;

  return {
    movements: ((data ?? []) as CashMovementRow[]).map(mapCashMovement),
    total: count ?? 0,
  };
}

/** Movimentações concluídas; com período, filtra pela data do movimento. */
export async function findCompletedMovements(
  scope: TenantScope,
  period?: { startDate: string; endDate: string },
): Promise<MovementTotalRow[]> {
  const columns = period
    ? "type, amount, movement_date, transfer_id"
    : "type, amount, transfer_id";

  const { data, error } = await fetchAllPages((from, to) => {
    let query = supabase
      .from("cash_movements")
      .select(columns)
      .eq("organization_id", scope.organizationId)
      .eq("status", "completed");

    if (period) {
      query = query
        .gte("movement_date", period.startDate)
        .lte("movement_date", period.endDate)
        .order("movement_date", { ascending: true });
    }

    return query.order("id").range(from, to);
  });

  if (error) throw error;

  return data as unknown as MovementTotalRow[];
}

type InstallmentTable = "accounts_receivable" | "accounts_payable";

/** Saldos de todas as parcelas de contas a receber ou a pagar. */
export async function findInstallmentBalances(
  scope: TenantScope,
  parent: InstallmentTable,
): Promise<InstallmentBalance[]> {
  const { data, error } = await supabase
    .from(`${parent}_installments`)
    .select(`
      amount,
      paid_amount,
      status,
      due_date,
      ${parent}!inner(
        organization_id
      )
    `)
    .eq(`${parent}.organization_id`, scope.organizationId);

  if (error) throw error;

  return (data ?? []) as unknown as InstallmentBalance[];
}
