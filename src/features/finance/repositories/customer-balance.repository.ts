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
