import { describe, expect, it } from "vitest";

import { getReceivePaymentError, getUsableCredit, previewCustomerPayment } from "@/features/finance/finance.credit.rules";

describe("pagamento do cliente", () => {
  it("deve 50 e paga 70: abate 50 e fica 20 de crédito", () => {
    expect(previewCustomerPayment(50, 70)).toEqual({ applied: 50, credit: 20, stillOpen: 0 });
  });

  it("paga menos do que deve: abate tudo e o resto continua em aberto", () => {
    expect(previewCustomerPayment(100, 30)).toEqual({ applied: 30, credit: 0, stillOpen: 70 });
  });

  it("sem dívida, tudo vira crédito", () => {
    expect(previewCustomerPayment(0, 40)).toEqual({ applied: 0, credit: 40, stillOpen: 0 });
  });

  it("valida valor e conta", () => {
    expect(getReceivePaymentError(0, "a")).toMatch(/valor/);
    expect(getReceivePaymentError(10, "")).toMatch(/conta/);
    expect(getReceivePaymentError(10, "a")).toBeNull();
  });

  it("usa no máximo o que deve", () => {
    expect(getUsableCredit(20, 15)).toBe(15);
    expect(getUsableCredit(20, 0)).toBe(0);
  });
});
