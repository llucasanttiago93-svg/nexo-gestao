import { describe, expect, it } from "vitest";

import {
  buildFinancePage,
  buildPayablePlan,
  getOutstanding,
  isPendingStatus,
  resolveNextDueDate,
  getEffectiveStatus,
} from "@/features/finance/finance.rules";
import {
  groupCashFlowByMonth,
  sumMovements,
  summarizeInstallments,
} from "@/features/finance/services/finance.calculations";

const parcela = (due_date: string, amount: number, paid_amount: number, status: string) => ({
  due_date,
  amount,
  paid_amount,
  status,
});

describe("regras de parcelas", () => {
  it("considera em aberto, parcial e vencido como pendentes", () => {
    expect(["open", "partially_paid", "overdue"].every(isPendingStatus)).toBe(true);
    expect(isPendingStatus("paid")).toBe(false);
    expect(isPendingStatus("cancelled")).toBe(false);
  });

  it("calcula o saldo da parcela sem nunca ficar negativo", () => {
    expect(getOutstanding(parcela("2026-01-10", 100, 40, "partially_paid"))).toBe(60);
    expect(getOutstanding(parcela("2026-01-10", "100.00" as unknown as number, 150, "paid"))).toBe(0);
  });

  it("próximo vencimento é a parcela pendente mais antiga", () => {
    const parcelas = [
      parcela("2026-03-10", 100, 0, "open"),
      parcela("2026-01-10", 100, 100, "paid"),
      parcela("2026-02-10", 100, 0, "open"),
    ];

    expect(resolveNextDueDate(parcelas)).toBe("2026-02-10");
  });

  it("com tudo pago, o próximo vencimento é o mais recente; sem parcelas, null", () => {
    const parcelas = [parcela("2026-01-10", 100, 100, "paid"), parcela("2026-02-10", 100, 100, "paid")];

    expect(resolveNextDueDate(parcelas)).toBe("2026-02-10");
    expect(resolveNextDueDate([])).toBeNull();
  });

  it("resume o total em aberto e o vencido", () => {
    const parcelas = [
      parcela("2026-01-10", 100, 30, "overdue"),
      parcela("2026-02-10", 50, 0, "open"),
      parcela("2026-03-10", 80, 80, "paid"),
    ];

    expect(summarizeInstallments(parcelas)).toEqual({ pending: 120, overdue: 70 });
  });

  it("calcula o número de páginas", () => {
    expect(buildFinancePage(25, 1, 10).totalPages).toBe(3);
    expect(buildFinancePage(0, 1, 10).totalPages).toBe(0);
  });
});

describe("movimentações de caixa", () => {
  const movimentos = [
    { type: "income", amount: 200, transfer_id: null, movement_date: "2026-01-05" },
    { type: "expense", amount: "50", transfer_id: null, movement_date: "2026-01-20" },
    { type: "expense", amount: 1000, transfer_id: "t1", movement_date: "2026-01-21" },
    { type: "income", amount: 1000, transfer_id: "t1", movement_date: "2026-01-21" },
    { type: "income", amount: 80, transfer_id: null, movement_date: "2026-02-02" },
  ];

  it("soma entradas e saídas ignorando transferências entre contas", () => {
    expect(sumMovements(movimentos)).toEqual({ income: 280, expense: 50 });
  });

  it("agrupa o fluxo de caixa por mês", () => {
    expect(groupCashFlowByMonth(movimentos)).toEqual([
      { date: "2026-01-01", income: 200, expense: 50, balance: 150 },
      { date: "2026-02-01", income: 80, expense: 0, balance: 80 },
    ]);
  });
});

describe("buildPayablePlan", () => {
  it("parcelado divide o valor total", () => {
    expect(buildPayablePlan("installments", 300, 3)).toEqual({ total: 300, installments: 3 });
  });
  it("conta fixa repete o valor todo mês", () => {
    expect(buildPayablePlan("recurring", 1500, 12)).toEqual({ total: 18000, installments: 12 });
    expect(buildPayablePlan("recurring", 99.9, 3)).toEqual({ total: 299.7, installments: 3 });
  });
});

describe("getEffectiveStatus", () => {
  it("em aberto com vencimento passado vira vencido", () => {
    expect(getEffectiveStatus("open", "2026-12-01", "2026-12-14")).toBe("overdue");
    expect(getEffectiveStatus("partially_paid", "2026-12-13", "2026-12-14")).toBe("overdue");
  });

  it("vence hoje ou depois continua em aberto; pago não muda", () => {
    expect(getEffectiveStatus("open", "2026-12-14", "2026-12-14")).toBe("open");
    expect(getEffectiveStatus("paid", "2026-12-01", "2026-12-14")).toBe("paid");
    expect(getEffectiveStatus("open", null, "2026-12-14")).toBe("open");
  });
});
