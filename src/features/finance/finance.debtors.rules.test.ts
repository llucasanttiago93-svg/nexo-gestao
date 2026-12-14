import { describe, expect, it } from "vitest";

import { buildReminderMessage, groupDebtors } from "@/features/finance/finance.debtors.rules";

const row = (customerId: string, amount: number, paid: number, due: string) => ({ amount, paid_amount: paid, due_date: due, customerId, name: `Cliente ${customerId}`, phone: null });

describe("quem está devendo", () => {
  it("agrupa por cliente, separa atrasado e põe atrasados primeiro", () => {
    const debtors = groupDebtors([row("a", 100, 0, "2026-12-20"), row("b", 50, 0, "2026-12-01"), row("a", 80, 30, "2026-12-25"), row("c", 10, 10, "2026-11-01")], "2026-12-14");
    expect(debtors.map((debtor) => [debtor.customerId, debtor.open, debtor.overdue, debtor.count])).toEqual([["b", 50, 50, 1], ["a", 150, 0, 2]]);
    expect(debtors[1].oldestDueDate).toBe("2026-12-20");
  });

  it("monta o lembrete com o primeiro nome", () => {
    const [debtor] = groupDebtors([row("b", 50, 0, "2026-12-01")], "2026-12-14");
    const text = buildReminderMessage({ ...debtor, name: "Maria Silva" }, "Loja X", { currency: (v) => `R$ ${v}`, date: (iso) => iso.split("-").reverse().join("/") });
    expect(text).toBe("Olá, Maria! Aqui é da Loja X. Passando para lembrar do valor de R$ 50 com vencimento desde 01/12/2026. Qualquer dúvida, é só chamar. Obrigado!");
  });
});
