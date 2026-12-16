import { describe, expect, it } from "vitest";

import {
  calculateCashChange,
  cashPortion,
  dateAfter,
  daysUntil,
  getInstallmentsError,
  hasMethod,
  nextInstallment,
  resolveInstallments,
  withMethod,
  type InstallmentRow,
} from "@/features/pos/pos.installments.rules";

const today = "2026-12-16";
const row = (patch: Partial<InstallmentRow>): InstallmentRow => ({ id: 1, dueDate: today, amount: null, method: "pix", ...patch });

describe("datas das parcelas", () => {
  it("converte dias em data e data em dias", () => {
    expect(dateAfter(today, 30)).toBe("2027-01-15");
    expect(daysUntil(today, "2027-01-15")).toBe(30);
    expect(daysUntil(today, today)).toBe(0);
  });
});

describe("resolveInstallments", () => {
  it("uma parcela em branco recebe o total", () => {
    expect(resolveInstallments(100, [row({})]).map((item) => item.amount)).toEqual([100]);
  });

  it("divide o que falta entre as parcelas em branco; a última leva os centavos", () => {
    const result = resolveInstallments(100, [row({ amount: 40 }), row({ id: 2 }), row({ id: 3 }), row({ id: 4 })]);
    expect(result.map((item) => item.amount)).toEqual([40, 20, 20, 20]);
    expect(resolveInstallments(100, [row({}), row({ id: 2 }), row({ id: 3 })]).map((item) => item.amount)).toEqual([33.33, 33.33, 33.34]);
  });
});

describe("dinheiro e troco", () => {
  it("troco sai do que o cliente deu acima da parte em dinheiro", () => {
    const items = resolveInstallments(80, [row({ method: "cash", amount: 50 }), row({ id: 2, method: "pix" })]);
    expect(cashPortion(items)).toBe(50);
    expect(calculateCashChange(100, 50)).toBe(50);
    expect(calculateCashChange(null, 50)).toBe(0);
  });
});

describe("nextInstallment", () => {
  it("nova parcela 30 dias depois da última, valor em branco", () => {
    expect(nextInstallment([row({ method: "pix" })], today, 9)).toEqual({ id: 9, method: "pix", dueDate: "2027-01-15", amount: null });
  });

  it("depois de dinheiro, a próxima vira fiado (dinheiro é só na hora)", () => {
    expect(nextInstallment([row({ method: "cash" })], today, 2).method).toBe("on_account");
  });
});

describe("getInstallmentsError", () => {
  const check = (installments: ReturnType<typeof resolveInstallments>, extra = {}) =>
    getInstallmentsError({ total: 100, installments, today, hasCustomer: true, receivedCash: null, ...extra });

  it("aceita parcelas que somam o total", () => {
    expect(check(resolveInstallments(100, [row({ amount: 50 }), row({ id: 2, method: "on_account", dueDate: "2027-01-15" })]))).toBeNull();
  });

  it("recusa soma diferente, data passada, dinheiro no futuro e fiado sem cliente", () => {
    expect(check(resolveInstallments(100, [row({ amount: 60 })]))).toContain("soma");
    expect(check(resolveInstallments(100, [row({ dueDate: "2026-12-01" })]))).toContain("já passou");
    expect(check(resolveInstallments(100, [row({ method: "cash", dueDate: "2027-01-15" })]))).toContain("hoje");
    expect(check(resolveInstallments(100, [row({ method: "on_account", dueDate: "2027-01-15" })]), { hasCustomer: false })).toContain("cliente");
  });

  it("pede a forma de pagamento quando ficou em branco", () => {
    expect(check(resolveInstallments(100, [row({ method: null })]))).toContain("sem forma de pagamento");
    expect(hasMethod({ method: null, amount: 10, dueDate: today })).toBe(false);
    expect(hasMethod({ method: "pix", amount: 10, dueDate: today })).toBe(true);
  });

  it("recusa dinheiro recebido menor que a parte em dinheiro", () => {
    expect(check(resolveInstallments(100, [row({ method: "cash" })]), { receivedCash: 50 })).toContain("menor");
  });
});

describe("withMethod", () => {
  it("dinheiro é hoje; fiado para hoje vai para 30 dias; Pix mantém a data", () => {
    expect(withMethod(row({ dueDate: "2027-01-15" }), "cash", today).dueDate).toBe(today);
    expect(withMethod(row({}), "on_account", today).dueDate).toBe("2027-01-15");
    expect(withMethod(row({ dueDate: "2027-01-10" }), "pix", today)).toMatchObject({ method: "pix", dueDate: "2027-01-10" });
  });
});
