import { describe, expect, it } from "vitest";

import { calculateChange, getCheckoutError, searchPosProducts } from "@/features/pos/pos.rules";

import type { PosProduct } from "@/features/pos/pos.types";

const products: PosProduct[] = [
  { id: "1", name: "Camiseta Básica", sku: "CAM-01", barcode: null, price: 50, stock: 10 },
  { id: "2", name: "Calça Jeans", sku: "7891234567890", barcode: null, price: 120, stock: 5 },
  { id: "3", name: "Boné", sku: "BON-01", barcode: "7891000315507", price: 30, stock: 2 },
];

describe("busca do PDV", () => {
  it("acha pelo código de barras guardado no SKU", () => {
    expect(searchPosProducts(products, "7891234567890")[0].id).toBe("2");
  });

  it("acha pelo código de barras cadastrado no produto", () => {
    expect(searchPosProducts(products, "7891000315507").map((p) => p.id)).toEqual(["3"]);
  });

  it("acha pelo nome sem acento e sem maiúsculas", () => {
    expect(searchPosProducts(products, "bone").map((p) => p.id)).toEqual(["3"]);
    expect(searchPosProducts(products, "calca").map((p) => p.id)).toEqual(["2"]);
  });

  it("coloca o SKU exato antes dos parciais", () => {
    const list = [...products, { id: "4", name: "Kit CAM-01 + boné", sku: "KIT-1", barcode: null, price: 70, stock: 1 }];
    expect(searchPosProducts(list, "cam-01").map((p) => p.id)).toEqual(["1", "4"]);
  });

  it("não busca com texto vazio", () => {
    expect(searchPosProducts(products, "  ")).toEqual([]);
  });
});

describe("troco", () => {
  it("calcula o troco em centavos", () => {
    expect(calculateChange(37.9, 50)).toBe(12.1);
  });

  it("nunca fica negativo", () => {
    expect(calculateChange(50, 20)).toBe(0);
  });
});

describe("validação do caixa", () => {
  const ok = { itemsCount: 1, subtotal: 100, discount: 0, total: 100 };

  it("libera a venda certa", () => {
    expect(getCheckoutError(ok)).toBeNull();
  });

  it("exige produto", () => {
    expect(getCheckoutError({ ...ok, itemsCount: 0 })).toBe("Adicione pelo menos um produto.");
  });

  it("barra desconto maior que o subtotal", () => {
    expect(getCheckoutError({ ...ok, discount: 150 })).toMatch(/desconto/);
  });

  it("barra dinheiro recebido menor que o total", () => {
    expect(getCheckoutError({ ...ok, received: 80 })).toMatch(/recebido/);
  });
});
