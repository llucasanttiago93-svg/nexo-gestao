import { describe, expect, it } from "vitest";

import {
  buildReorderSuggestions,
  getReorderTotal,
  sumSoldByProduct,
} from "@/features/purchases/purchases.reorder.rules";

const product = (id: string, stock: number, minStock = 0) => ({
  id, name: id, sku: id, stock, minStock, costPrice: 2,
});

describe("sugestão de compra", () => {
  it("soma vendas e desconta cancelamentos", () => {
    expect(sumSoldByProduct([
      { productId: "a", quantity: -5 },
      { productId: "a", quantity: -3 },
      { productId: "a", quantity: 2 },
      { productId: "b", quantity: -1 },
    ])).toEqual({ a: 6, b: 1 });
  });

  it("calcula quanto comprar para cobrir os dias escolhidos mais o mínimo", () => {
    // 60 vendidos em 30 dias = 2 por dia; 30 dias de cobertura = 60, + mínimo 5, - estoque 10 = 55.
    const [suggestion] = buildReorderSuggestions([product("a", 10, 5)], { a: 60 }, { periodDays: 30, coverDays: 30 });
    expect(suggestion).toMatchObject({ sold: 60, dailyAverage: 2, daysLeft: 5, suggestedQuantity: 55 });
  });

  it("sem vendas, só repõe até o estoque mínimo", () => {
    const suggestions = buildReorderSuggestions(
      [product("parado", 1, 4), product("ok", 10, 4)],
      {},
      { periodDays: 30, coverDays: 30 },
    );
    expect(suggestions.map((s) => [s.id, s.suggestedQuantity, s.daysLeft])).toEqual([["parado", 3, null]]);
  });

  it("estoque zerado ou negativo vem primeiro", () => {
    const suggestions = buildReorderSuggestions(
      [product("devagar", 20), product("zerado", -2), product("rapido", 3)],
      { devagar: 30, zerado: 3, rapido: 30 },
      { periodDays: 30, coverDays: 30 },
    );
    expect(suggestions.map((s) => s.id)).toEqual(["zerado", "rapido", "devagar"]);
    expect(suggestions[0].suggestedQuantity).toBe(3);
  });

  it("total da compra sugerida", () => {
    expect(getReorderTotal([{ quantity: 3, unitCost: 1.1 }, { quantity: 1, unitCost: 0.7 }])).toBe(4);
  });
});
