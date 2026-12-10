import { describe, expect, it } from "vitest";

import {
  formatMovementQuantity,
  getAdjustmentError,
  getMovementLink,
} from "@/features/inventory/inventory.rules";

describe("getAdjustmentError", () => {
  it("aceita um estoque novo diferente do atual", () => {
    expect(getAdjustmentError({ currentStock: 3, newStock: 10 })).toBeNull();
    expect(getAdjustmentError({ currentStock: 3, newStock: 0 })).toBeNull();
  });

  it("recusa negativo, quebrado e igual ao atual", () => {
    expect(getAdjustmentError({ currentStock: 3, newStock: -1 })).toMatch(/negativo/);
    expect(getAdjustmentError({ currentStock: 3, newStock: 1.5 })).toMatch(/inteiro/);
    expect(getAdjustmentError({ currentStock: 3, newStock: Number.NaN })).toMatch(/inteiro/);
    expect(getAdjustmentError({ currentStock: 3, newStock: 3 })).toMatch(/igual/);
  });
});

describe("movimentos", () => {
  it("mostra sinal de entrada e saída", () => {
    expect(formatMovementQuantity(5)).toBe("+5");
    expect(formatMovementQuantity(-2)).toBe("-2");
  });

  it("liga venda ao pedido e compra à compra", () => {
    expect(getMovementLink("sale", "o1")).toBe("/orders/o1");
    expect(getMovementLink("sale_cancel", "o1")).toBe("/orders/o1");
    expect(getMovementLink("purchase", "p1")).toBe("/purchases/p1");
    expect(getMovementLink("adjustment", "x")).toBeNull();
    expect(getMovementLink("sale", null)).toBeNull();
  });
});
