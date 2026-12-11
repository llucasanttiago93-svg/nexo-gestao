import { describe, expect, it } from "vitest";

import { canChargeOrder } from "@/features/orders/orders.rules";

describe("cobrar pedido por PIX", () => {
  it("cobra pedido ativo que ainda não foi pago", () => {
    expect(canChargeOrder({ status: "pending", paymentStatus: "pending", total: 10 })).toBe(true);
    expect(canChargeOrder({ status: "completed", paymentStatus: "partially_paid", total: 10 })).toBe(true);
  });

  it("não cobra pedido pago, cancelado ou sem valor", () => {
    expect(canChargeOrder({ status: "pending", paymentStatus: "paid", total: 10 })).toBe(false);
    expect(canChargeOrder({ status: "cancelled", paymentStatus: "pending", total: 10 })).toBe(false);
    expect(canChargeOrder({ status: "pending", paymentStatus: "pending", total: 0 })).toBe(false);
  });
});
