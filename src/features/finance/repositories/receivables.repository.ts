import { buildContainsFilter } from "@/lib/search-filter";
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
  /** Clientes cujo nome bate com a busca. */
  customerIds?: string[];
  status?: string;
  /** Hoje (AAAA-MM-DD), para o filtro "Vencido". */
  today: string;
  /** Vencimento das parcelas entre estas datas (AAAA-MM-DD). */
  startDate?: string;
  endDate?: string;
  from: number;
  to: number;
}

export async function findReceivablesPage(scope: TenantScope, filters: ReceivableFilters) {
  const overdue = filters.status === "overdue";
  const byDate = Boolean(filters.startDate || filters.endDate);
  let query = supabase
    .from("accounts_receivable")
    .select(
      `
        *,
        customers (
          name
        ),
        accounts_receivable_installments${overdue || byDate ? "!inner" : ""} (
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
    const byText = buildContainsFilter(["description"], filters.search);
    const ids = filters.customerIds ?? [];
    query = query.or(ids.length ? `${byText},customer_id.in.(${ids.join(",")})` : byText);
  }

  if (overdue) {
    // Vencido = ainda falta receber e alguma parcela já passou da data.
    query = query
      .in("status", ["open", "partially_paid", "overdue"])
      .lt("accounts_receivable_installments.due_date", filters.today)
      .in("accounts_receivable_installments.status", ["open", "partially_paid", "overdue"]);
  } else if (filters.status) {
    query = query.eq("status", filters.status);
  }

  if (filters.startDate) query = query.gte("accounts_receivable_installments.due_date", filters.startDate);
  if (filters.endDate) query = query.lte("accounts_receivable_installments.due_date", filters.endDate);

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
