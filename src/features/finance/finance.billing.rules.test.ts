import { describe, expect, it } from "vitest";

import { buildInstallmentPreview, getOrderBillingError } from "@/features/finance/finance.billing.rules";

describe("buildInstallmentPreview", () => {
  it("divide com os centavos na última parcela", () => {
    const parts = buildInstallmentPreview(100, { installments: 3, firstDueDate: "2026-12-14", intervalDays: 30 });
    expect(parts.map((part) => part.amount)).toEqual([33.33, 33.33, 33.34]);
    expect(parts.reduce((sum, part) => sum + part.amount, 0)).toBeCloseTo(100, 2);
  });

  it("vence a cada intervalo, virando mês e ano", () => {
    const parts = buildInstallmentPreview(90, { installments: 3, firstDueDate: "2026-12-14", intervalDays: 30 });
    expect(parts.map((part) => part.dueDate)).toEqual(["2026-12-14", "2027-01-13", "2027-02-12"]);
  });

  it("à vista é uma parcela só com o total", () => {
    expect(buildInstallmentPreview(59.9, { installments: 1, firstDueDate: "2026-12-14", intervalDays: 30 })).toEqual([
      { number: 1, dueDate: "2026-12-14", amount: 59.9 },
    ]);
  });
});

describe("getOrderBillingError", () => {
  const base = { orderId: "o", installments: 2, firstDueDate: "2026-12-14", intervalDays: 30, paymentMethod: null };

  it("aceita uma cobrança válida", () => {
    expect(getOrderBillingError(base)).toBeNull();
  });

  it("barra parcelas fora de 1 a 24 e data vazia", () => {
    expect(getOrderBillingError({ ...base, installments: 0 })).toMatch(/parcelas/);
    expect(getOrderBillingError({ ...base, installments: 25 })).toMatch(/parcelas/);
    expect(getOrderBillingError({ ...base, firstDueDate: "" })).toMatch(/data/);
  });
});
