import { buildContainsFilter } from "@/lib/search-filter";
import { supabase } from "@/lib/supabase";

import {
  mapAccountPayable,
  mapPayableInstallment,
  type PayableInstallmentRow,
  type PayableRow,
} from "@/features/finance/repositories/installments.mapper";

import type {
  AccountPayable,
  PayableInstallment,
} from "@/features/finance/finance.types";
import type {
  CreatePayableInput,
  PayInstallmentInput,
} from "@/features/finance/finance.inputs";
import type { TenantScope } from "@/features/organization/organization.types";

interface PayableFilters {
  search?: string;
  status?: string;
  /** Hoje (AAAA-MM-DD), para o filtro "Vencido". */
  today: string;
  /** Vencimento das parcelas entre estas datas (AAAA-MM-DD). */
  startDate?: string;
  endDate?: string;
  from: number;
  to: number;
}

export async function findPayablesPage(scope: TenantScope, filters: PayableFilters) {
  const overdue = filters.status === "overdue";
  const inner = overdue || Boolean(filters.startDate || filters.endDate);
  let query = supabase
    .from("accounts_payable")
    .select(
      `
        *,
        accounts_payable_installments${inner ? "!inner" : ""} (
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
    query = query.or(buildContainsFilter(["description"], filters.search));
  }

  if (overdue) {
    query = query
      .in("status", ["open", "partially_paid", "overdue"])
      .lt("accounts_payable_installments.due_date", filters.today)
      .in("accounts_payable_installments.status", ["open", "partially_paid", "overdue"]);
  } else if (filters.status) {
    query = query.eq("status", filters.status);
  }

  if (filters.startDate) query = query.gte("accounts_payable_installments.due_date", filters.startDate);
  if (filters.endDate) query = query.lte("accounts_payable_installments.due_date", filters.endDate);

  const { data, error, count } = await query.range(filters.from, filters.to);

  if (error) throw error;

  return {
    payables: ((data ?? []) as PayableRow[]).map(mapAccountPayable),
    total: count ?? 0,
  };
}

export async function findPayableById(
  scope: TenantScope,
  payableId: string,
): Promise<AccountPayable> {
  const { data, error } = await supabase
    .from("accounts_payable")
    .select("*")
    .eq("id", payableId)
    .eq("organization_id", scope.organizationId)
    .single();

  if (error) throw error;

  return mapAccountPayable(data as PayableRow);
}

export async function findPayableInstallments(
  scope: TenantScope,
  payableId: string,
): Promise<PayableInstallment[]> {
  const { data, error } = await supabase
    .from("accounts_payable_installments")
    .select(`
      *,
      accounts_payable!inner (
        organization_id
      )
    `)
    .eq("payable_id", payableId)
    .eq("accounts_payable.organization_id", scope.organizationId)
    .order("installment_number", { ascending: true });

  if (error) throw error;

  return ((data ?? []) as PayableInstallmentRow[]).map(mapPayableInstallment);
}

/** Função do banco que cria a conta e divide o valor nas parcelas. */
export async function callCreatePayable(input: CreatePayableInput): Promise<string> {
  const { data, error } = await supabase.rpc("create_payable_with_installments", {
    p_description: input.description,
    p_amount: input.amount,
    p_due_date: input.dueDate,
    p_installments: input.installments,
    p_category_id: input.categoryId ?? null,
    p_notes: input.notes ?? null,
  });

  if (error) throw error;

  return data;
}

/** Função do banco que baixa a parcela, gera a saída no caixa e atualiza o saldo. */
export async function callPayPayableInstallment(input: PayInstallmentInput) {
  const { data, error } = await supabase.rpc("pay_payable_installment", {
    p_installment_id: input.installmentId,
    p_financial_account_id: input.financialAccountId,
    p_amount: input.amount,
  });

  if (error) throw error;

  return data;
}
