import { supabase } from "@/lib/supabase";
import { fetchAllPages } from "@/lib/fetch-all-pages";

import type { InstallmentBalance } from "@/features/finance/finance.rules";
import type { TenantScope } from "@/features/organization/organization.types";

/** Parcelas de todas as contas a receber de um cliente. */
export async function findCustomerInstallments(scope: TenantScope, customerId: string): Promise<InstallmentBalance[]> {
  return fetchAllPages<InstallmentBalance>(
    (from, to) =>
      supabase
        .from("accounts_receivable_installments")
        .select("amount, paid_amount, status, due_date, accounts_receivable!inner(organization_id, customer_id)")
        .eq("accounts_receivable.organization_id", scope.organizationId)
        .eq("accounts_receivable.customer_id", customerId)
        .order("due_date")
        .range(from, to) as unknown as PromiseLike<{ data: InstallmentBalance[] | null; error: { message: string } | null }>,
    "Não foi possível carregar o que o cliente tem a pagar.",
  );
}

export interface DebtorInstallmentRow {
  amount: number | string;
  paid_amount: number | string;
  due_date: string;
  accounts_receivable: {
    customer_id: string | null;
    customers: { name: string; phone: string | null } | { name: string; phone: string | null }[] | null;
  } | null;
}

/** Parcelas a receber ainda em aberto, com o cliente de cada uma. */
export async function findOpenInstallmentsWithCustomer(scope: TenantScope): Promise<DebtorInstallmentRow[]> {
  return fetchAllPages<DebtorInstallmentRow>(
    (from, to) =>
      supabase
        .from("accounts_receivable_installments")
        .select("amount, paid_amount, due_date, accounts_receivable!inner(organization_id, customer_id, customers(name, phone))")
        .eq("accounts_receivable.organization_id", scope.organizationId)
        .in("status", ["open", "partially_paid", "overdue"])
        .order("due_date")
        .range(from, to) as unknown as PromiseLike<{ data: DebtorInstallmentRow[] | null; error: { message: string } | null }>,
    "Não foi possível carregar quem está devendo.",
  );
}
