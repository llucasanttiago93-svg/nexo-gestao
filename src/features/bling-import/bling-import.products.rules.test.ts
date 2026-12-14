import { describe, expect, it } from "vitest";

import { buildProducts } from "@/features/bling-import/bling-import.products.rules";

const base = { id: "1", codigo: "SKU1", descricao: "Shampoo", situacao: "Ativo", preco: "42,3000", "preco de custo": "20,0000", estoque: "5,0000", "estoque minimo": "2,00", unidade: "un", ncm: "3305.10.00", cest: "20.020.00", "gtin/ean": "7891234567895", origem: "0", "categoria do produto": "Cabelo>>Shampoos" };

describe("buildProducts", () => {
  it("converte preço, estoque, unidade e códigos fiscais", () => {
    const [product] = buildProducts([base], new Set()).products;
    expect(product).toMatchObject({ ref: "produto:1", sku: "SKU1", price: 42.3, cost: 20, stock: 5, minStock: 2, unit: "UN", ncm: "33051000", cest: "2002000", barcode: "7891234567895", active: true, category: "Cabelo>>Shampoos" });
  });

  it("estoque negativo vira zero e código de barras inválido fica vazio", () => {
    const [product] = buildProducts([{ ...base, estoque: "-3,0000", "gtin/ean": "123" }], new Set()).products;
    expect(product.stock).toBe(0);
    expect(product.barcode).toBe("");
  });

  it("excluído só entra (inativo) se foi vendido; código repetido fica para o primeiro", () => {
    const records = [
      base,
      { ...base, id: "2", descricao: "Velho", situacao: "Excluído" },
      { ...base, id: "3", descricao: "Vendido", situacao: "Excluído" },
      { ...base, id: "4", descricao: "Outro", situacao: "Inativo" },
    ];
    const result = buildProducts(records, new Set(["vendido"]));
    expect(result.skipped).toBe(1);
    expect(result.products.map((p) => [p.ref, p.active, p.sku, p.barcode])).toEqual([
      ["produto:1", true, "SKU1", "7891234567895"],
      ["produto:3", false, "", ""],
      ["produto:4", false, "", ""],
    ]);
  });
});
