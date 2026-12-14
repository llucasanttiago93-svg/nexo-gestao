import { describe, expect, it } from "vitest";

import { summarizeExpenses } from "@/features/reports/services/reports.expenses.calculations";

const row = (payable: string, amount: number, category: string | null) => ({
  payable_id: payable,
  paid_amount: String(amount),
  accounts_payable: { finance_categories: category ? { name: category } : null },
});

describe("summarizeExpenses", () => {
  it("agrupa por categoria do maior para o menor", () => {
    const result = summarizeExpenses([row("a", 100, "Aluguel"), row("b", 30, "Energia"), row("c", 50, "Aluguel")], new Set());
    expect(result.byCategory).toEqual([{ name: "Aluguel", amount: 150 }, { name: "Energia", amount: 30 }]);
    expect(result.total).toBe(180);
  });

  it("deixa de fora compras de mercadoria (já são custo dos produtos)", () => {
    const result = summarizeExpenses([row("compra", 500, null), row("x", 20, null)], new Set(["compra"]));
    expect(result.byCategory).toEqual([{ name: "Sem categoria", amount: 20 }]);
  });
});
