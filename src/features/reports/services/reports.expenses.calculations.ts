import type { ReportExpenseRow } from "@/features/reports/repositories/report-expenses.repository";

export interface ExpenseByCategory {
  name: string;
  amount: number;
}

const NO_CATEGORY = "Sem categoria";

/**
 * Despesas pagas no período, por categoria, do maior para o menor.
 * Compras de mercadoria ficam de fora: o custo delas já entra como "Custo dos produtos" quando vendidas.
 */
export function summarizeExpenses(rows: ReportExpenseRow[], purchasePayableIds: Set<string>) {
  const totals = new Map<string, number>();
  for (const row of rows) {
    if (purchasePayableIds.has(row.payable_id)) continue;
    const name = row.accounts_payable?.finance_categories?.name ?? NO_CATEGORY;
    totals.set(name, (totals.get(name) ?? 0) + Number(row.paid_amount));
  }
  const byCategory: ExpenseByCategory[] = [...totals]
    .map(([name, amount]) => ({ name, amount: Math.round(amount * 100) / 100 }))
    .sort((a, b) => b.amount - a.amount);
  return { total: byCategory.reduce((sum, item) => sum + item.amount, 0), byCategory };
}
