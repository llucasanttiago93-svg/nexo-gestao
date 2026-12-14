import { describe, expect, it } from "vitest";

import { getAvailableCredit, getCreditLimitError } from "@/features/pos/pos.credit.rules";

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
