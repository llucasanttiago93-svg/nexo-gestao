import { describe, expect, it } from "vitest";

import { summarizeCustomerBalance } from "@/features/finance/finance.customer.rules";

describe("saldo do cliente", () => {
  it("soma o que falta pagar e separa o vencido pela data", () => {
    const balance = summarizeCustomerBalance(
      [
        { amount: 100, paid_amount: 40, status: "partially_paid", due_date: "2026-12-01" },
        { amount: 50, paid_amount: 0, status: "open", due_date: "2026-12-20" },
        { amount: 30, paid_amount: 30, status: "paid", due_date: "2026-11-01" },
        { amount: 20, paid_amount: 0, status: "cancelled", due_date: "2026-11-01" },
      ],
      "2026-12-11",
    );

    expect(balance).toEqual({ open: 110, overdue: 60, openInstallments: 2 });
  });
});
