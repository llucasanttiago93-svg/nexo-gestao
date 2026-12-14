import { describe, expect, it } from "vitest";

import { estimateFee, estimateFees, getFeeProblem } from "@/features/payment-fees/payment-fees.rules";

const credit = { method: "credit_card", percent: 3.5, fixed: 0.5 };

describe("taxas das formas de pagamento", () => {
  it("calcula percentual + fixo, arredondado em centavos", () => {
    expect(estimateFee(100, credit)).toBe(4);
    expect(estimateFee(0, credit)).toBe(0);
    expect(estimateFee(100, undefined)).toBe(0);
  });

  it("soma as partes da venda; forma sem taxa não cobra", () => {
    expect(estimateFees([{ method: "credit_card", amount: 200 }, { method: "cash", amount: 50 }], [credit])).toBe(7.5);
  });

  it("recusa taxa negativa ou absurda", () => {
    expect(getFeeProblem({ ...credit, percent: -1 })).not.toBeNull();
    expect(getFeeProblem({ ...credit, fixed: 500 })).not.toBeNull();
    expect(getFeeProblem(credit)).toBeNull();
  });
});
