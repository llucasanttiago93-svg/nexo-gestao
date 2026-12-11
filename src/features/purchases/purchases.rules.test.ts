import { describe, expect, it } from "vitest";

import {
  addDraftItem,
  calculateInstallmentValue,
  calculatePurchaseTotal,
  getPurchaseError,
  searchPurchaseProducts,
  type PurchaseCheck,
} from "@/features/purchases/purchases.rules";

import type { PurchaseProduct } from "@/features/purchases/purchases.types";

const products: PurchaseProduct[] = [
  { id: "1", name: "Camiseta Básica", sku: "CAM-01", barcode: "7891000315507", costPrice: 20, stock: 5 },
  { id: "2", name: "Calça Jeans", sku: "CAL-01", barcode: null, costPrice: 55.5, stock: 0 },
  { id: "3", name: "Camisa Polo", sku: "CAM", barcode: null, costPrice: 40, stock: 2 },
];

const valid: PurchaseCheck = {
  supplierId: "s1",
  purchaseDate: "2026-12-10",
  installments: 1,
  firstDueDate: "2026-12-10",
  items: [{ quantity: 2, unitCost: 10 }],
};

describe("searchPurchaseProducts", () => {
  it("coloca o SKU exato primeiro", () => {
    expect(searchPurchaseProducts(products, "cam").map((p) => p.id)).toEqual(["3", "1"]);
  });

  it("acha pelo código de barras lido no leitor", () => {
    expect(searchPurchaseProducts(products, "7891000315507").map((p) => p.id)).toEqual(["1"]);
  });

  it("ignora acentos e maiúsculas", () => {
    expect(searchPurchaseProducts(products, "CALCA").map((p) => p.id)).toEqual(["2"]);
  });

  it("não busca com texto vazio", () => {
    expect(searchPurchaseProducts(products, "  ")).toEqual([]);
  });
});

describe("totais", () => {
  it("soma quantidade × custo com centavos certos", () => {
    expect(calculatePurchaseTotal([{ quantity: 3, unitCost: 0.1 }, { quantity: 1, unitCost: 55.5 }])).toBe(55.8);
  });

  it("divide o total nas parcelas", () => {
    expect(calculateInstallmentValue(100, 3)).toBe(33.33);
  });
});

describe("addDraftItem", () => {
  it("usa o custo atual do produto", () => {
    expect(addDraftItem([], products[1])[0]).toMatchObject({ productId: "2", quantity: 1, unitCost: 55.5 });
  });

  it("soma 1 quando o produto já está na compra", () => {
    const items = addDraftItem(addDraftItem([], products[0]), products[0]);
    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(2);
  });
});

describe("getPurchaseError", () => {
  it("aceita uma compra válida", () => {
    expect(getPurchaseError(valid)).toBeNull();
  });

  it("exige fornecedor e produtos", () => {
    expect(getPurchaseError({ ...valid, supplierId: "" })).toBe("Escolha o fornecedor.");
    expect(getPurchaseError({ ...valid, items: [] })).toBe("Adicione pelo menos um produto.");
  });

  it("recusa quantidade zero ou quebrada e custo negativo", () => {
    expect(getPurchaseError({ ...valid, items: [{ quantity: 0, unitCost: 1 }] })).toMatch(/quantidade/);
    expect(getPurchaseError({ ...valid, items: [{ quantity: 1.5, unitCost: 1 }] })).toMatch(/quantidade/);
    expect(getPurchaseError({ ...valid, items: [{ quantity: 1, unitCost: -1 }] })).toMatch(/custo/);
  });

  it("limita as parcelas entre 1 e 120", () => {
    expect(getPurchaseError({ ...valid, installments: 0 })).toMatch(/parcelas/);
    expect(getPurchaseError({ ...valid, installments: 121 })).toMatch(/parcelas/);
  });

  it("exige vencimento só quando a compra tem valor", () => {
    expect(getPurchaseError({ ...valid, firstDueDate: "" })).toMatch(/vencimento/);
    expect(getPurchaseError({ ...valid, firstDueDate: "", items: [{ quantity: 1, unitCost: 0 }] })).toBeNull();
  });
});
