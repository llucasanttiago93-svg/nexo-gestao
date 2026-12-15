import { throwIfError } from "@/lib/database-error";
import { fetchAllPages } from "@/lib/fetch-all";
import { supabase } from "@/lib/supabase";

import type { ReportPeriod } from "@/features/reports/reports.types";

export interface ReportExpenseRow {
  paid_amount: number | string;
  payable_id: string;
  accounts_payable: { finance_categories: { name: string } | null } | null;
}

/** Parcelas de contas a pagar pagas no período (regime de caixa), com a categoria da conta. */
export async function findExpensesPaidBetween(organizationId: string, period: ReportPeriod): Promise<ReportExpenseRow[]> {
  const { data, error } = await fetchAllPages((from, to) =>
    supabase
      .from("accounts_payable_installments")
      .select("paid_amount, payable_id, accounts_payable(finance_categories(name))")
      .eq("organization_id", organizationId)
      .gt("paid_amount", 0)
      .gte("paid_at", `${period.startDate}T00:00:00`)
      .lte("paid_at", `${period.endDate}T23:59:59`)
      .order("id", { ascending: true })
      .range(from, to),
  );
  throwIfError(error, "Não foi possível carregar as despesas");
  return data as unknown as ReportExpenseRow[];
}

/** Contas a pagar que vieram de compras de mercadoria (já entram no custo dos produtos). */
export async function findPurchasePayableIds(organizationId: string): Promise<Set<string>> {
  const { data, error } = await fetchAllPages((from, to) =>
    supabase
      .from("purchases")
      .select("payable_id")
      .eq("organization_id", organizationId)
      .not("payable_id", "is", null)
      .order("id", { ascending: true })
      .range(from, to),
  );
  throwIfError(error, "Não foi possível carregar as compras");
  return new Set((data as { payable_id: string }[]).map((row) => row.payable_id));
}
