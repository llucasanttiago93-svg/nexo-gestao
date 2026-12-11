import { describe, expect, it } from "vitest";

import {
  calculateItemTaxes,
  distributeAmount,
  getInterstateRate,
  getSaleCfop,
  isInterstate,
  type TaxContext,
} from "@/features/fiscal/fiscal.tax.rules";

const base: TaxContext = {
  regime: "simples",
  model: "nfe",
  issuerState: "SP",
  recipientState: "SP",
  recipientIeStatus: "non_contributor",
  icmsRate: 18,
  simplesCreditRate: 0,
  pisRate: null,
  cofinsRate: null,
};

const item = { origin: 0, taxableAmount: 100, icmsSt: false };

describe("CFOP", () => {
  it("venda no mesmo estado e para outro estado", () => {
    expect(getSaleCfop(false, false)).toBe("5102");
    expect(getSaleCfop(true, false)).toBe("6102");
  });

  it("produto com substituição tributária", () => {
    expect(getSaleCfop(false, true)).toBe("5405");
    expect(getSaleCfop(true, true)).toBe("6404");
  });

  it("NFC-e é sempre dentro do estado", () => {
    expect(isInterstate({ model: "nfce", issuerState: "SP", recipientState: "RJ" })).toBe(false);
    expect(isInterstate({ model: "nfe", issuerState: "SP", recipientState: "RJ" })).toBe(true);
    expect(isInterstate({ model: "nfe", issuerState: "SP", recipientState: null })).toBe(false);
  });
});

describe("Simples Nacional e MEI", () => {
  it("usa CSOSN 102 e não destaca PIS/COFINS", () => {
    const taxes = calculateItemTaxes(base, item);
    expect(taxes.icms).toMatchObject({ kind: "simples", csosn: "102" });
    expect(taxes.pis).toEqual({ cst: "49", base: 0, rate: 0, value: 0 });
    expect(taxes.cofins.value).toBe(0);
  });

  it("MEI segue a mesma regra", () => {
    expect(calculateItemTaxes({ ...base, regime: "mei" }, item).icms).toMatchObject({ csosn: "102" });
  });

  it("produto com ST usa CSOSN 500", () => {
    expect(calculateItemTaxes(base, { ...item, icmsSt: true }).icms).toMatchObject({ csosn: "500" });
  });

  it("dá crédito (CSOSN 101) só para contribuinte, em NF-e", () => {
    const context = { ...base, simplesCreditRate: 2.56, recipientIeStatus: "contributor" as const };
    expect(calculateItemTaxes(context, item).icms).toMatchObject({ csosn: "101", creditRate: 2.56, creditValue: 2.56 });
    expect(calculateItemTaxes({ ...context, model: "nfce" }, item).icms).toMatchObject({ csosn: "102" });
    expect(calculateItemTaxes({ ...context, recipientIeStatus: "non_contributor" }, item).icms).toMatchObject({ csosn: "102" });
  });
});

describe("regime normal", () => {
  it("Lucro Presumido: ICMS interno e PIS/COFINS cumulativos", () => {
    const taxes = calculateItemTaxes({ ...base, regime: "presumido" }, item);
    expect(taxes.icms).toEqual({ kind: "normal", cst: "00", origin: 0, base: 100, rate: 18, value: 18 });
    expect(taxes.pis).toEqual({ cst: "01", base: 100, rate: 0.65, value: 0.65 });
    expect(taxes.cofins).toEqual({ cst: "01", base: 100, rate: 3, value: 3 });
  });

  it("Lucro Real: PIS/COFINS não cumulativos", () => {
    const taxes = calculateItemTaxes({ ...base, regime: "real" }, item);
    expect(taxes.pis.value).toBe(1.65);
    expect(taxes.cofins.value).toBe(7.6);
  });

  it("alíquotas de PIS/COFINS da configuração têm prioridade", () => {
    const taxes = calculateItemTaxes({ ...base, regime: "real", pisRate: 0, cofinsRate: 0 }, item);
    expect(taxes.pis.value).toBe(0);
  });

  it("venda para outro estado usa a alíquota interestadual", () => {
    const taxes = calculateItemTaxes({ ...base, regime: "presumido", recipientState: "BA" }, item);
    expect(taxes.cfop).toBe("6102");
    expect(taxes.icms).toMatchObject({ rate: 7, value: 7 });
  });

  it("ST no regime normal usa CST 60 sem valor", () => {
    expect(calculateItemTaxes({ ...base, regime: "real" }, { ...item, icmsSt: true }).icms).toMatchObject({ cst: "60", value: 0 });
  });

  it("Simples com excesso de sublimite calcula ICMS como no regime normal e PIS/COFINS como no Simples", () => {
    const taxes = calculateItemTaxes({ ...base, regime: "simples_excess" }, item);
    expect(taxes.icms).toMatchObject({ kind: "normal", cst: "00", value: 18 });
    expect(taxes.pis.cst).toBe("49");
  });
});

describe("alíquota interestadual", () => {
  it("4% para importados, 7% do Sul/Sudeste para N/NE/CO/ES e 12% nos demais", () => {
    expect(getInterstateRate("SP", "RJ", 1)).toBe(4);
    expect(getInterstateRate("SP", "BA", 0)).toBe(7);
    expect(getInterstateRate("SP", "ES", 0)).toBe(7);
    expect(getInterstateRate("SP", "RJ", 0)).toBe(12);
    expect(getInterstateRate("BA", "SP", 0)).toBe(12);
  });
});

describe("rateio de desconto e frete", () => {
  it("divide proporcional sem perder centavos", () => {
    const shares = distributeAmount(10, [1, 1, 1]);
    expect(shares).toEqual([3.33, 3.33, 3.34]);
    expect(shares.reduce((a, b) => a + b, 0)).toBeCloseTo(10, 2);
  });

  it("valor zero ou sem itens não divide nada", () => {
    expect(distributeAmount(0, [10, 20])).toEqual([0, 0]);
    expect(distributeAmount(5, [0, 0])).toEqual([0, 0]);
  });
});
