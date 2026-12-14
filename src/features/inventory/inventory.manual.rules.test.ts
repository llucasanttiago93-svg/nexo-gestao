import { describe, expect, it } from "vitest";

import { getManualMovementDelta, getManualMovementError } from "@/features/inventory/inventory.rules";

const BASE = { productId: "p1", currentStock: 5, kind: "loss" as const, quantity: 2 };

describe("getManualMovementDelta", () => {
  it("entrada soma, perda e uso interno tiram", () => {
    expect(getManualMovementDelta("manual_in", 3)).toBe(3);
    expect(getManualMovementDelta("loss", 3)).toBe(-3);
    expect(getManualMovementDelta("internal_use", 3)).toBe(-3);
  });
});

describe("getManualMovementError", () => {
  it("aceita uma saída que cabe no estoque", () => {
    expect(getManualMovementError(BASE)).toBeNull();
    expect(getManualMovementError({ ...BASE, quantity: 5 })).toBeNull();
  });

  it("aceita entrada mesmo com estoque zerado", () => {
    expect(getManualMovementError({ ...BASE, currentStock: 0, kind: "manual_in" })).toBeNull();
  });

  it("recusa sem produto, quantidade inválida e saída maior que o estoque", () => {
    expect(getManualMovementError({ ...BASE, productId: "" })).toMatch(/produto/);
    expect(getManualMovementError({ ...BASE, quantity: 0 })).toMatch(/maior que zero/);
    expect(getManualMovementError({ ...BASE, quantity: 1.5 })).toMatch(/inteiro/);
    expect(getManualMovementError({ ...BASE, quantity: 6 })).toMatch(/tem 5/);
  });
});
