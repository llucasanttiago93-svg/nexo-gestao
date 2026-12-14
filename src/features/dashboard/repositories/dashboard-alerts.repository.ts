import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";

export interface DueInstallmentRow {
  amount: number | string;
  paid_amount: number | string;
  due_date: string;
}

const PENDING = ["open", "partially_paid", "overdue"];

/** Parcelas pendentes que vencem até a data (inclui as atrasadas). */
export async function findDueInstallments(
  table: "accounts_payable_installments" | "accounts_receivable_installments",
  organizationId: string,
  untilDate: string,
): Promise<DueInstallmentRow[]> {
  const { data, error } = await supabase
    .from(table)
    .select("amount, paid_amount, due_date")
    .eq("organization_id", organizationId)
    .in("status", PENDING)
    .lte("due_date", untilDate)
    .limit(1000);

  throwIfError(error, "Não foi possível carregar as contas que vencem");
  return (data ?? []) as DueInstallmentRow[];
}

/** Caixas do PDV abertos antes da data (esqueceram de fechar). */
export async function countOpenSessionsBefore(organizationId: string, beforeIso: string): Promise<number> {
  const { count, error } = await supabase
    .from("pos_sessions")
    .select("id", { count: "exact", head: true })
    .eq("organization_id", organizationId)
    .eq("status", "open")
    .lt("opened_at", beforeIso);

  throwIfError(error, "Não foi possível conferir os caixas abertos");
  return count ?? 0;
}
