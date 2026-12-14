import { describe, expect, it } from "vitest";

import { estimateReturnAmount, getReturnBlocker, getReturnableQuantities, validateReturn } from "@/features/returns/returns.rules";

import type { OrderReturn } from "@/features/returns/returns.types";

const items = [
  { id: "a", quantity: 3, unitPrice: 50 },
  { id: "b", quantity: 1, unitPrice: 100 },
];
const previous: OrderReturn[] = [
  { id: "r1", createdAt: "", reason: null, refundMethod: "cash", amount: 50, items: [{ orderItemId: "a", productName: "A", quantity: 1, unitPrice: 50 }] },
];

describe("devolução", () => {
  it("desconta o que já voltou", () => {
    const returnable = getReturnableQuantities(items, previous);
    expect(returnable.get("a")).toBe(2);
    expect(returnable.get("b")).toBe(1);
  });

  it("aplica o desconto do pedido proporcionalmente", () => {
    // Pedido de 250 com 25 de desconto: cada real vale 0,90.
    expect(estimateReturnAmount(items, { a: 2 }, { subtotal: 250, discount: 25 })).toBe(90);
    expect(estimateReturnAmount(items, { a: 1, b: 1 }, { subtotal: 250, discount: 0 })).toBe(150);
  });

  it("bloqueia pedido cancelado ou já todo devolvido", () => {
    expect(getReturnBlocker({ status: "cancelled" }, new Map([["a", 1]]))).toContain("cancelado");
    expect(getReturnBlocker({ status: "completed" }, new Map([["a", 0]]))).toContain("já foram devolvidos");
    expect(getReturnBlocker({ status: "completed" }, new Map([["a", 1]]))).toBeNull();
  });

  it("confere quantidades e pagamento", () => {
    const returnable = new Map([["a", 2]]);
    const base = { returnable, refundMethod: "cash" as const, paymentStatus: "paid" };
    expect(validateReturn({ ...base, quantities: {} })).toContain("pelo menos um item");
    expect(validateReturn({ ...base, quantities: { a: 3 } })).toContain("passa do que foi vendido");
    expect(validateReturn({ ...base, quantities: { a: 1 }, paymentStatus: "pending" })).toContain("valor em aberto");
    expect(validateReturn({ ...base, quantities: { a: 1 }, refundMethod: "none", paymentStatus: "pending" })).toBeNull();
    expect(validateReturn({ ...base, quantities: { a: 2 } })).toBeNull();
  });
});
