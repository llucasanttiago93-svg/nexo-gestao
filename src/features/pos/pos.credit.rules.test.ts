import { describe, expect, it } from "vitest";

import { getAvailableCredit, getCreditLimitError, getSavedCreditError } from "@/features/pos/pos.credit.rules";

const money = (value: number) => `R$ ${value.toFixed(2)}`;

describe("limite de fiado", () => {
  it("sem limite libera qualquer valor", () => {
    expect(getAvailableCredit({ limit: null, open: 900 })).toBeNull();
    expect(getCreditLimitError({ limit: null, open: 900 }, 5000, money)).toBeNull();
  });

  it("calcula quanto ainda cabe", () => {
    expect(getAvailableCredit({ limit: 500, open: 320 })).toBe(180);
    expect(getAvailableCredit({ limit: 500, open: 700 })).toBe(0);
  });

  it("deixa passar até o limite exato", () => {
    expect(getCreditLimitError({ limit: 500, open: 320 }, 180, money)).toBeNull();
  });

  it("barra o que passa e diz quanto ainda pode", () => {
    expect(getCreditLimitError({ limit: 500, open: 320 }, 200, money)).toMatch(/R\$ 180\.00/);
  });

  it("limite esgotado tem mensagem própria", () => {
    expect(getCreditLimitError({ limit: 500, open: 500 }, 10, money)).toMatch(/todo o limite/);
  });
});

describe("saldo do cliente no PDV", () => {
  it("deixa usar até o saldo", () => {
    expect(getSavedCreditError(20, 20, money)).toBeNull();
    expect(getSavedCreditError(0, 0, money)).toBeNull();
  });

  it("barra quando passa do saldo e explica como dividir", () => {
    expect(getSavedCreditError(20, 30, money)).toMatch(/Divida/);
    expect(getSavedCreditError(0, 5, money)).toMatch(/não tem saldo/);
  });
});
