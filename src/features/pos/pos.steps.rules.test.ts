import { describe, expect, it } from "vitest";

import { getNextAction } from "@/features/pos/pos.steps.rules";

describe("getNextAction", () => {
  it("fora da aba Pagamento, leva até ela", () => {
    expect(getNextAction({ tab: "product", paymentStep: "method", methodChosen: true })).toBe("go_to_payment");
    expect(getNextAction({ tab: "customer", paymentStep: "delivery", methodChosen: false })).toBe("go_to_payment");
  });

  it("no pagamento, primeiro a entrega, depois a forma, depois finaliza", () => {
    expect(getNextAction({ tab: "payment", paymentStep: "delivery", methodChosen: false })).toBe("continue_to_method");
    expect(getNextAction({ tab: "payment", paymentStep: "method", methodChosen: false })).toBe("choose_method");
    expect(getNextAction({ tab: "payment", paymentStep: "method", methodChosen: true })).toBe("finish");
  });
});
