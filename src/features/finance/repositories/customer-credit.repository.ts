import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";

import type { CreditKind, CreditMovement } from "@/features/finance/finance.credit.rules";
import type { TenantScope } from "@/features/organization/organization.types";

interface CreditMovementRow {
  id: string;
  amount: number | string;
  kind: CreditKind;
  description: string;
  created_at: string;
}

/** Tabela ou função ainda não criada (migração 042 não rodou): o cliente fica sem crédito. */
function isMissing(code: string | undefined): boolean {
  return code === "42P01" || code === "PGRST205" || code === "42883" || code === "PGRST202";
}

export async function findCreditMovements(scope: TenantScope, customerId: string, limit = 20): Promise<CreditMovement[]> {
  const { data, error } = await supabase
    .from("customer_credit_movements")
    .select("id, amount, kind, description, created_at")
    .eq("organization_id", scope.organizationId)
    .eq("customer_id", customerId)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (isMissing(error?.code)) return [];
  throwIfError(error, "Não foi possível carregar o crédito do cliente");
  return ((data ?? []) as CreditMovementRow[]).map((row) => ({
    id: row.id, amount: Number(row.amount), kind: row.kind, description: row.description, createdAt: row.created_at,
  }));
}

export async function callCreditBalance(customerId: string): Promise<number> {
  const { data, error } = await supabase.rpc("customer_credit_balance", { p_customer_id: customerId });
  if (isMissing(error?.code)) return 0;
  throwIfError(error, "Não foi possível carregar o crédito do cliente");
  return Number(data ?? 0);
}

export async function callReceiveCustomerPayment(input: { customerId: string; amount: number; accountId: string; paymentMethod: string | null }) {
  const { data, error } = await supabase.rpc("receive_customer_payment", {
    p_customer_id: input.customerId,
    p_amount: input.amount,
    p_financial_account_id: input.accountId,
    p_payment_method: input.paymentMethod ?? undefined,
  });
  throwIfError(error, "Não foi possível registrar o pagamento");
  const result = (data ?? {}) as { applied?: number; credit_added?: number; credit_balance?: number };
  return { applied: Number(result.applied ?? 0), creditAdded: Number(result.credit_added ?? 0), creditBalance: Number(result.credit_balance ?? 0) };
}

export async function callUseCustomerCredit(customerId: string, receivableId: string | null): Promise<number> {
  const { data, error } = await supabase.rpc("use_customer_credit", { p_customer_id: customerId, p_receivable_id: receivableId ?? undefined });
  throwIfError(error, "Não foi possível usar o crédito");
  return Number((data as { used?: number } | null)?.used ?? 0);
}

export async function callAddCustomerCredit(customerId: string, amount: number, description: string): Promise<number> {
  const { data, error } = await supabase.rpc("add_customer_credit", { p_customer_id: customerId, p_amount: amount, p_description: description });
  throwIfError(error, "Não foi possível lançar o crédito");
  return Number(data ?? 0);
}
