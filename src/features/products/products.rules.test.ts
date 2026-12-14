import { describe, expect, it } from "vitest";

import {
  adjustPrice,
  calculateMargin,
  getPriceAdjustError,
  toDuplicateValues,
  formatNcm,
  generateSku,
  isValidCest,
  isValidGtin,
  isValidNcm,
  onlyDigits,
  toOptionalDigits,
} from "@/features/products/products.rules";

describe("isValidGtin", () => {
  it("aceita códigos de barras reais", () => {
    expect(isValidGtin("7891000315507")).toBe(true); // EAN-13
    expect(isValidGtin("96385074")).toBe(true); // EAN-8
    expect(isValidGtin("036000291452")).toBe(true); // UPC-A (12)
    expect(isValidGtin("17891000315504")).toBe(true); // GTIN-14
  });

  it("recusa dígito verificador errado", () => {
    expect(isValidGtin("7891000315508")).toBe(false);
  });

  it("recusa tamanho errado ou letras", () => {
    expect(isValidGtin("123456789")).toBe(false);
    expect(isValidGtin("789100031550A")).toBe(false);
    expect(isValidGtin("")).toBe(false);
  });
});

describe("NCM e CEST", () => {
  it("NCM precisa de 8 números", () => {
    expect(isValidNcm("61091000")).toBe(true);
    expect(isValidNcm("6109100")).toBe(false);
    expect(isValidNcm("6109.10.00")).toBe(false);
  });

  it("CEST precisa de 7 números", () => {
    expect(isValidCest("2803800")).toBe(true);
    expect(isValidCest("280380")).toBe(false);
  });

  it("mostra o NCM no formato da tabela", () => {
    expect(formatNcm("61091000")).toBe("6109.10.00");
    expect(formatNcm("123")).toBe("123");
  });
});

describe("limpeza dos campos", () => {
  it("tira pontos, traços e espaços", () => {
    expect(onlyDigits("6109.10-00 ")).toBe("61091000");
  });

  it("campo vazio vira null", () => {
    expect(toOptionalDigits("")).toBeNull();
    expect(toOptionalDigits("  ")).toBeNull();
    expect(toOptionalDigits(undefined)).toBeNull();
    expect(toOptionalDigits("6109.10.00")).toBe("61091000");
  });
});

describe("generateSku", () => {
  it("usa as 3 primeiras letras do nome, sem acento, e 4 caracteres", () => {
    expect(generateSku("Água Micelar", () => 0)).toBe("AGU-AAAA");
    expect(generateSku("Shampoo Hidratante")).toMatch(/^SHA-[A-Z2-9]{4}$/);
  });

  it("nome sem letras vira PRD", () => {
    expect(generateSku("***", () => 0.99)).toBe("PRD-9999");
  });
});

describe("calculateMargin", () => {
  it("lucro e margem sobre o preço", () => {
    expect(calculateMargin(100, 60)).toEqual({ profit: 40, marginPercent: 40 });
    expect(calculateMargin(49.9, 22)).toEqual({ profit: 27.9, marginPercent: 55.9 });
  });
  it("negativo quando vende abaixo do custo; null sem custo", () => {
    expect(calculateMargin(50, 60)?.profit).toBe(-10);
    expect(calculateMargin(50, 0)).toBeNull();
  });
});

describe("toDuplicateValues", () => {
  it("limpa código, código de barras e estoque", () => {
    const copy = toDuplicateValues({
      isKit: false, brand: "", weightKg: 0, widthCm: 0, heightCm: 0, lengthCm: 0,
      id: "p", name: "Camisa", sku: "CAM", categoryId: "c", category: "Roupas", price: 50, costPrice: 20, stock: 9, minStock: 1,
      status: "active", createdAt: "", parentId: null, variationAttributes: null, hasVariations: false,
      barcode: "7891234567895", ncm: "61091000", cest: null, unit: "UN", origin: 0, icmsSt: false,
    });
    expect(copy).toMatchObject({ name: "Camisa (cópia)", sku: "", barcode: "", stock: 0, price: 50, categoryId: "c" });
  });
});

describe("adjustPrice", () => {
  it("reajusta e arredonda", () => {
    expect(adjustPrice(49.9, 10, "cents")).toBe(54.89);
    expect(adjustPrice(49.9, 10, "ninety")).toBe(54.9);
    expect(adjustPrice(49.9, 10, "whole")).toBe(55);
    expect(adjustPrice(100, -5, "cents")).toBe(95);
  });
  it("valida o percentual", () => {
    expect(getPriceAdjustError(0)).toContain("Informe");
    expect(getPriceAdjustError(-95)).toContain("entre");
    expect(getPriceAdjustError(10)).toBeNull();
  });
});
