import { describe, expect, it } from "vitest";

import {
  addProductToCart,
  calculateLineTotal,
  calculateOrderTotal,
  calculateSubtotal,
  changeCartItemQuantity,
  clampToAvailable,
  getAddableProducts,
  getAvailableStock,
  parseAmount,
  removeCartItem,
  updateCartLine,
} from "@/features/orders/services/order-cart.service";

import type { OrderCreateProduct } from "@/features/orders/orders.types";

const camiseta: OrderCreateProduct = { id: "p1", name: "Camiseta", sku: "CAM", barcode: null, price: 50, stock: 3 };
const boné: OrderCreateProduct = { id: "p2", name: "Boné", sku: "BON", barcode: null, price: 30, stock: 1 };

describe("carrinho do pedido", () => {
  it("adiciona um produto novo com o total calculado", () => {
    const items = addProductToCart([], camiseta, 2);

    expect(items).toEqual([
      { productId: "p1", productName: "Camiseta", sku: "CAM", quantity: 2, unitPrice: 50, discount: 0, totalPrice: 100 },
    ]);
  });

  it("soma a quantidade quando o produto já está no carrinho", () => {
    const items = addProductToCart(addProductToCart([], camiseta, 1)!, camiseta, 2);

    expect(items).toHaveLength(1);
    expect(items![0]).toMatchObject({ quantity: 3, totalPrice: 150 });
  });

  it("recusa passar do estoque", () => {
    const items = addProductToCart([], camiseta, 2)!;

    expect(addProductToCart(items, camiseta, 2)).toBeNull();
  });

  it("desconta do estoque disponível o que já está no carrinho", () => {
    const items = addProductToCart([], camiseta, 2)!;

    expect(getAvailableStock(camiseta, items)).toBe(1);
    expect(getAvailableStock(boné, items)).toBe(1);
  });

  it("esconde da lista os produtos que já usaram todo o estoque", () => {
    const items = addProductToCart([], boné, 1)!;

    expect(getAddableProducts([camiseta, boné], items).map((product) => product.id)).toEqual(["p1"]);
  });

  it("mantém a quantidade alterada entre 1 e o estoque", () => {
    const items = addProductToCart([], camiseta, 1)!;

    expect(changeCartItemQuantity(items, camiseta, 10)[0]).toMatchObject({ quantity: 3, totalPrice: 150 });
    expect(changeCartItemQuantity(items, camiseta, 0)[0]).toMatchObject({ quantity: 1, totalPrice: 50 });
  });

  it("remove um item", () => {
    const items = addProductToCart(addProductToCart([], camiseta, 1)!, boné, 1)!;

    expect(removeCartItem(items, "p1").map((item) => item.productId)).toEqual(["p2"]);
  });

  it("limita a quantidade escolhida ao disponível, com mínimo 1", () => {
    expect(clampToAvailable(5, 3)).toBe(3);
    expect(clampToAvailable(0, 3)).toBe(1);
    expect(clampToAvailable(2, 0)).toBe(1);
  });
});

describe("totais do pedido", () => {
  it("soma o subtotal dos itens", () => {
    const items = addProductToCart(addProductToCart([], camiseta, 2)!, boné, 1)!;

    expect(calculateSubtotal(items)).toBe(130);
  });

  it("aplica desconto e frete e nunca fica negativo", () => {
    expect(calculateOrderTotal(100, 10, 15)).toBe(105);
    expect(calculateOrderTotal(100, 500, 0)).toBe(0);
  });

  it("converte o valor digitado, tratando inválido e negativo como zero", () => {
    expect(parseAmount("12.5")).toBe(12.5);
    expect(parseAmount("abc")).toBe(0);
    expect(parseAmount("-3")).toBe(0);
  });
});

describe("preço e desconto do item (PDV)", () => {
  const product = { id: "p1", name: "Batom", sku: "BT", barcode: null, price: 30, stock: 5 };

  it("calcula o valor do item com desconto, sem passar do valor", () => {
    expect(calculateLineTotal(30, 2, 5)).toBe(55);
    expect(calculateLineTotal(30, 1, 50)).toBe(0);
  });

  it("adiciona com preço e desconto escolhidos na hora", () => {
    const items = addProductToCart([], product, 2, { unitPrice: 25, discount: 4 });
    expect(items?.[0]).toMatchObject({ unitPrice: 25, discount: 4, totalPrice: 46 });
  });

  it("muda quantidade, preço e desconto de um item", () => {
    const items = addProductToCart([], product, 1) ?? [];
    const changed = updateCartLine(items, product, { quantity: 9, unitPrice: 28, discount: 3 });
    expect(changed[0]).toMatchObject({ quantity: 5, unitPrice: 28, discount: 3, totalPrice: 137 });
  });
});
