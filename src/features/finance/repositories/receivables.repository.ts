import { supabase } from "@/lib/supabase";

import {
  mapAccountReceivable,
  mapReceivableInstallment,
  type ReceivableInstallmentRow,
  type ReceivableRow,
} from "@/features/finance/repositories/installments.mapper";

import type {
  AccountReceivable,
  ReceivableInstallment,
} from "@/features/finance/finance.types";
import type {
  CreateReceivableFromOrderInput,
  PayInstallmentInput,
} from "@/features/finance/finance.inputs";
import type { TenantScope } from "@/features/organization/organization.types";

interface ReceivableFilters {
  search?: string;
  status?: string;
  from: number;
  to: number;
}

export async function findReceivablesPage(scope: TenantScope, filters: ReceivableFilters) {
  let query = supabase
    .from("accounts_receivable")
    .select(
      `
        *,
        customers (
          name
        ),
        accounts_receivable_installments (
          due_date,
          amount,
          paid_amount,
          status,
          installment_number
        )
      `,
      { count: "exact" },
    )
    .eq("organization_id", scope.organizationId)
    .order("created_at", { ascending: false });

  if (filters.search) {
    query = query.ilike("description", `%${filters.search}%`);
  }

  if (filters.status) {
    query = query.eq("status", filters.status);
  }

  const { data, error, count } = await query.range(filters.from, filters.to);

  if (error) throw error;

  return {
    receivables: ((data ?? []) as ReceivableRow[]).map(mapAccountReceivable),
    total: count ?? 0,
  };
}

export async function findReceivableById(
  scope: TenantScope,
  receivableId: string,
): Promise<AccountReceivable> {
  const { data, error } = await supabase
    .from("accounts_receivable")
    .select("*")
    .eq("id", receivableId)
    .eq("organization_id", scope.organizationId)
    .single();

  if (error) throw error;

  return mapAccountReceivable(data as ReceivableRow);
}

export async function findReceivableInstallments(
  scope: TenantScope,
  receivableId: string,
): Promise<ReceivableInstallment[]> {
  const { data, error } = await supabase
    .from("accounts_receivable_installments")
    .select(`
      *,
      accounts_receivable!inner (
        organization_id
      )
    `)
    .eq("receivable_id", receivableId)
    .eq("accounts_receivable.organization_id", scope.organizationId)
    .order("installment_number", { ascending: true });

  if (error) throw error;

  return ((data ?? []) as ReceivableInstallmentRow[]).map(mapReceivableInstallment);
}

export async function callCreateReceivableFromOrder(
  input: CreateReceivableFromOrderInput,
): Promise<string> {
  const { data, error } = await supabase.rpc("create_receivable_from_order", {
    p_order_id: input.orderId,
    p_due_date: input.dueDate ?? undefined,
    p_payment_method: input.paymentMethod ?? null,
  });

  if (error) throw error;

  return data;
}

/** Função do banco que baixa a parcela, gera a entrada no caixa e atualiza o saldo. */
export async function callPayReceivableInstallment(input: PayInstallmentInput) {
  const { data, error } = await supabase.rpc("pay_receivable_installment", {
    p_installment_id: input.installmentId,
    p_financial_account_id: input.financialAccountId,
    p_amount: input.amount,
  });

  if (error) throw error;

  return data;
}
