import { describe, expect, it } from "vitest";

import { getAccountFormError, getTransferError, parseMoneyInput } from "@/features/finance/finance.accounts.rules";

describe("getAccountFormError", () => {
  it("exige nome e saldo numérico", () => {
    expect(getAccountFormError({ name: "Itaú", initialBalance: 0 })).toBeNull();
    expect(getAccountFormError({ name: "Caixa", initialBalance: -50 })).toBeNull();
    expect(getAccountFormError({ name: "  ", initialBalance: 0 })).toMatch(/nome/);
    expect(getAccountFormError({ name: "Itaú", initialBalance: Number.NaN })).toMatch(/saldo/);
  });
});

describe("getTransferError", () => {
  const base = { sourceAccountId: "a", destinationAccountId: "b", amount: 100 };

  it("aceita duas contas diferentes e valor positivo", () => {
    expect(getTransferError(base)).toBeNull();
  });

  it("recusa conta faltando, a mesma conta e valor inválido", () => {
    expect(getTransferError({ ...base, destinationAccountId: "" })).toMatch(/Escolha/);
    expect(getTransferError({ ...base, destinationAccountId: "a" })).toMatch(/diferentes/);
    expect(getTransferError({ ...base, amount: 0 })).toMatch(/maior que zero/);
  });
});

describe("parseMoneyInput", () => {
  it("entende vírgula, ponto de milhar e vazio", () => {
    expect(parseMoneyInput("1.234,56")).toBe(1234.56);
    expect(parseMoneyInput("10,5")).toBe(10.5);
    expect(parseMoneyInput("99.90")).toBe(99.9);
    expect(parseMoneyInput("")).toBe(0);
    expect(Number.isNaN(parseMoneyInput("abc"))).toBe(true);
  });
});
