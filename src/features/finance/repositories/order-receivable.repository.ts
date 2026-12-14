import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";

import { mapAccountReceivable, type ReceivableRow } from "@/features/finance/repositories/installments.mapper";

import type { OrderBillingInput } from "@/features/finance/finance.billing.rules";
import type { AccountReceivable } from "@/features/finance/finance.types";
import type { TenantScope } from "@/features/organization/organization.types";

/** Conta a receber ligada ao pedido (null = cobrança ainda não lançada). */
export async function findReceivableByOrder(scope: TenantScope, orderId: string): Promise<AccountReceivable | null> {
  const { data, error } = await supabase
    .from("accounts_receivable")
    .select("*")
    .eq("organization_id", scope.organizationId)
    .eq("order_id", orderId)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  throwIfError(error, "Não foi possível carregar a cobrança do pedido");
  return data ? mapAccountReceivable(data as ReceivableRow) : null;
}

/** Função do banco que cria a conta a receber do pedido com as parcelas (migração 041). */
export async function callCreateOrderReceivable(input: OrderBillingInput): Promise<string> {
  const { data, error } = await supabase.rpc("create_order_receivable", {
    p_order_id: input.orderId,
    p_installments: input.installments,
    p_first_due_date: input.firstDueDate,
    p_interval_days: input.intervalDays,
    p_payment_method: input.paymentMethod ?? "",
  });
  throwIfError(error, "Não foi possível lançar a cobrança do pedido");
  return data as string;
}
