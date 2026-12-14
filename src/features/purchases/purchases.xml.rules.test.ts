import { describe, expect, it } from "vitest";

import { hasFractionalQuantity, matchXmlItems, mergeDraftItems, salePriceFromCost, toNewProductData } from "@/features/purchases/purchases.xml.rules";

import type { XmlItem } from "@/features/purchases/purchases.nfe-xml";

const item = (extra: Partial<XmlItem>): XmlItem => ({
  code: "C1", name: "Item", barcode: null, ncm: "33051000", cest: null, unit: "UN", quantity: 2, unitCost: 10, ...extra,
});
const products = [
  { id: "p1", name: "Shampoo", sku: "SHP", barcode: "7891234567895", costPrice: 9, stock: 0 },
  { id: "p2", name: "Creme", sku: "abc-1", barcode: null, costPrice: 5, stock: 0 },
];

describe("entrada por XML", () => {
  it("liga pelo código de barras e depois pelo código", () => {
    const lines = matchXmlItems([item({ barcode: "7891234567895" }), item({ code: "ABC-1" }), item({ code: "NOVO" })], products);
    expect(lines.map((line) => [line.product?.id ?? null, line.matchedBy])).toEqual([["p1", "barcode"], ["p2", "code"], [null, null]]);
  });

  it("arredonda quantidade com fração e avisa", () => {
    const lines = matchXmlItems([item({ quantity: 2.5 })], products);
    expect(lines[0].quantity).toBe(3);
    expect(hasFractionalQuantity(lines)).toBe(true);
  });

  it("produto novo com preço pela margem e estoque zero", () => {
    expect(salePriceFromCost(14, 100)).toBe(28);
    const data = toNewProductData(item({ unit: "XX", ncm: "123", unitCost: 14.555 }), 50);
    expect(data).toMatchObject({ unit: "UN", ncm: "", stock: 0, costPrice: 14.56, price: 21.83, sku: "C1" });
  });
});

describe("mergeDraftItems", () => {
  it("junta o mesmo produto com custo médio", () => {
    expect(mergeDraftItems([
      { productId: "p1", quantity: 2, unitCost: 10 },
      { productId: "p2", quantity: 1, unitCost: 5 },
      { productId: "p1", quantity: 2, unitCost: 20 },
    ])).toEqual([{ productId: "p1", quantity: 4, unitCost: 15 }, { productId: "p2", quantity: 1, unitCost: 5 }]);
  });
});
