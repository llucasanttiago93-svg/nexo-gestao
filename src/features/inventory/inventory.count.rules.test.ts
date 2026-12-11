import { describe, expect, it } from "vitest";

import {
  addOneToCount,
  filterCountableProducts,
  findProductByCode,
  getCountDifferences,
  parseCountInput,
  summarizeCount,
} from "@/features/inventory/inventory.count.rules";

const products = [
  { id: "a", name: "Caneca azul", sku: "CAN-01", barcode: "7891234567895", stock: 10 },
  { id: "b", name: "Prato", sku: "PRA-01", barcode: null, stock: 3 },
  { id: "c", name: "Copo", sku: "COP-01", barcode: null, stock: 0 },
];

describe("contagem de estoque", () => {
  it("lê a quantidade digitada", () => {
    expect(parseCountInput("")).toBeNull();
    expect(parseCountInput(" 7 ")).toBe(7);
    expect(parseCountInput("2,5")).toBeNaN();
    expect(parseCountInput("-1")).toBeNaN();
  });

  it("mostra só o que mudou", () => {
    const differences = getCountDifferences(products, { a: 8, b: 3, c: 2 });
    expect(differences.map((item) => [item.product.id, item.difference])).toEqual([
      ["a", -2],
      ["c", 2],
    ]);
  });

  it("resume a contagem", () => {
    expect(summarizeCount(products, { a: 8, c: 2 })).toEqual({
      countedProducts: 2,
      totalProducts: 3,
      changedProducts: 2,
      missingUnits: 2,
      extraUnits: 2,
    });
  });

  it("acha o produto pelo código de barras ou pelo código", () => {
    expect(findProductByCode(products, "7891234567895")?.id).toBe("a");
    expect(findProductByCode(products, "pra-01")?.id).toBe("b");
    expect(findProductByCode(products, "999")).toBeNull();
    expect(findProductByCode(products, " ")).toBeNull();
  });

  it("filtra e soma leituras", () => {
    expect(filterCountableProducts(products, "cop").map((item) => item.id)).toEqual(["c"]);
    expect(addOneToCount(addOneToCount({}, "a"), "a")).toEqual({ a: 2 });
  });
});
