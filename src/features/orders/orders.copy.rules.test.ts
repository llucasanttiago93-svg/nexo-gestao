import { describe, expect, it } from "vitest";

import { buildCopiedCart, type OrderCopy } from "@/features/orders/orders.copy.rules";

const products = [
  { id: "a", name: "Shampoo", sku: "S1", barcode: null, price: 20, stock: 10 },
  { id: "b", name: "Creme", sku: "C1", barcode: null, price: 15, stock: 1 },
  { id: "c", name: "Óleo", sku: "O1", barcode: null, price: 30, stock: 0 },
];

const copy = (items: OrderCopy["items"]): OrderCopy => ({ customerId: "x", items, discount: 0, shipping: 0, paymentMethod: null, notes: "" });

describe("buildCopiedCart", () => {
  it("usa o preço de hoje", () => {
    const { items, warnings } = buildCopiedCart(copy([{ productId: "a", quantity: 2 }]), products);
    expect(items[0]).toMatchObject({ unitPrice: 20, quantity: 2, totalPrice: 40 });
    expect(warnings).toEqual([]);
  });

  it("repetir pedido usa o preço de hoje; editar mantém o preço e o desconto combinados", () => {
    const line = { productId: "a", quantity: 2, unitPrice: 18, discount: 4 };
    expect(buildCopiedCart(copy([line]), products).items[0]).toMatchObject({ unitPrice: 20, discount: 0, totalPrice: 40 });
    expect(buildCopiedCart(copy([line]), products, true).items[0]).toMatchObject({ unitPrice: 18, discount: 4, totalPrice: 32 });
  });

  it("reduz a quantidade ao estoque e avisa", () => {
    const { items, warnings } = buildCopiedCart(copy([{ productId: "b", quantity: 3 }]), products);
    expect(items[0].quantity).toBe(1);
    expect(warnings[0]).toMatch(/reduzida/);
  });

  it("deixa de fora produto sem estoque ou excluído", () => {
    const { items, warnings } = buildCopiedCart(copy([{ productId: "c", quantity: 1 }, { productId: "z", quantity: 1 }]), products);
    expect(items).toEqual([]);
    expect(warnings).toHaveLength(2);
  });
});
