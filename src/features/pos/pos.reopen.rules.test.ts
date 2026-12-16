import { describe, expect, it } from "vitest";

import { withReservedStock } from "@/features/orders/orders.edit.rules";
import { buildCartFromOrder } from "@/features/pos/pos.reopen.rules";

import type { PosProduct } from "@/features/pos/pos.types";

const products: PosProduct[] = [
  { id: "a", name: "Shampoo", sku: "SH", barcode: null, price: 20, stock: 1 },
  { id: "b", name: "Creme", sku: "CR", barcode: null, price: 15.5, stock: 0 },
];

describe("withReservedStock", () => {
  it("devolve ao disponível o que o pedido reaberto já tirou do estoque", () => {
    const result = withReservedStock(products, [{ productId: "a", productName: "Shampoo", quantity: 2 }, { productId: "b", productName: "Creme", quantity: 1 }]);
    expect(result.find((p) => p.id === "a")?.stock).toBe(3);
    expect(result.find((p) => p.id === "b")?.stock).toBe(1);
  });

  it("sem pedido reaberto, não muda nada", () => {
    expect(withReservedStock(products, [])).toBe(products);
  });
});

describe("buildCartFromOrder", () => {
  it("sem preço gravado (pedido antigo), usa o de hoje e junta linhas do mesmo produto", () => {
    const { items, missing } = buildCartFromOrder(
      [{ productId: "a", productName: "Shampoo", quantity: 1 }, { productId: "b", productName: "Creme", quantity: 2 }, { productId: "a", productName: "Shampoo", quantity: 1 }],
      products,
    );
    expect(missing).toEqual([]);
    expect(items).toEqual([
      { productId: "a", productName: "Shampoo", sku: "SH", quantity: 2, unitPrice: 20, discount: 0, totalPrice: 40 },
      { productId: "b", productName: "Creme", sku: "CR", quantity: 2, unitPrice: 15.5, discount: 0, totalPrice: 31 },
    ]);
  });

  it("mantém o preço e o desconto combinados no pedido", () => {
    const { items } = buildCartFromOrder([{ productId: "a", productName: "Shampoo", quantity: 2, unitPrice: 18, discount: 6 }], products);
    expect(items).toEqual([{ productId: "a", productName: "Shampoo", sku: "SH", quantity: 2, unitPrice: 18, discount: 6, totalPrice: 30 }]);
  });

  it("avisa do produto que não está mais à venda", () => {
    const { items, missing } = buildCartFromOrder([{ productId: "x", productName: "Antigo", quantity: 1 }, { productId: null, productName: "Do Bling", quantity: 1 }], products);
    expect(items).toEqual([]);
    expect(missing).toEqual(["Antigo", "Do Bling"]);
  });
});
