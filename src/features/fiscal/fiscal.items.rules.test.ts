import { describe, expect, it } from "vitest";

import { calculateItems } from "@/features/fiscal/fiscal.items.rules";
import { buildTaxContext } from "@/features/fiscal/fiscal.payload.rules";
import { sampleDraftInput } from "@/features/fiscal/fiscal.test-data";

describe("calculateItems com desconto no item", () => {
  const input = sampleDraftInput();
  const base = input.items[0];
  const items = [
    { ...base, quantity: 2, unitPrice: 50, discount: 10 },
    { ...base, quantity: 1, unitPrice: 90 },
  ];

  it("soma o desconto do item ao desconto do pedido rateado pelo valor líquido", () => {
    const result = calculateItems(buildTaxContext(input), items, { discount: 18, shipping: 0 });
    expect(result.map((item) => item.gross)).toEqual([100, 90]);
    // Líquidos 90 e 90: o desconto do pedido (18) vai metade para cada.
    expect(result.map((item) => item.discount)).toEqual([19, 9]);
  });

  it("sem desconto no item, continua como antes", () => {
    const result = calculateItems(buildTaxContext(input), [{ ...base, quantity: 1, unitPrice: 100 }], { discount: 10, shipping: 5 });
    expect(result[0].discount).toBe(10);
    expect(result[0].shipping).toBe(5);
  });
});
