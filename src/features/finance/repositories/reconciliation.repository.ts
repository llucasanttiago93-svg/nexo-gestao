import { fetchAllPages } from "@/lib/fetch-all";
import { supabase } from "@/lib/supabase";
import { throwIfError } from "@/lib/database-error";

import type { MovementToMatch } from "@/features/finance/finance.reconciliation.rules";
import type { TenantScope } from "@/features/organization/organization.types";

interface MovementMatchRow {
  id: string;
  type: MovementToMatch["type"];
  amount: number | string;
  movement_date: string;
}

export interface ManualMovementInput {
  accountId: string;
  type: "income" | "expense";
  amount: number;
  movementDate: string;
  description: string;
}

/** Movimentações concluídas de uma conta num período, para comparar com o extrato. */
export async function findMovementsToMatch(
  scope: TenantScope,
  filters: { accountId: string; startDate: string; endDate: string },
): Promise<MovementToMatch[]> {
  const { data, error } = await fetchAllPages((from, to) =>
    supabase
      .from("cash_movements")
      .select("id, type, amount, movement_date")
      .eq("organization_id", scope.organizationId)
      .eq("financial_account_id", filters.accountId)
      .eq("status", "completed")
      .gte("movement_date", filters.startDate)
      .lte("movement_date", filters.endDate)
      .order("id")
      .range(from, to),
  );

  throwIfError(error, "Não foi possível ler as movimentações do caixa.");

  return (data as MovementMatchRow[]).map((row) => ({
    id: row.id,
    type: row.type,
    amount: Number(row.amount),
    movementDate: row.movement_date,
  }));
}

/** Função do banco (migração 032) que grava a movimentação e atualiza o saldo da conta. */
export async function callRecordCashMovement(input: ManualMovementInput): Promise<string> {
  const { data, error } = await supabase.rpc("record_cash_movement", {
    p_account_id: input.accountId,
    p_type: input.type,
    p_amount: input.amount,
    p_movement_date: input.movementDate,
    p_description: input.description,
  });

  throwIfError(error, "Não foi possível lançar no caixa.");

  return data as string;
}
