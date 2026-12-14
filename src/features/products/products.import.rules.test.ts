import { describe, expect, it } from "vitest";

import { buildImportRows, splitCategoryPath } from "@/features/products/products.import.row";
import { getMissingColumns, mapColumns, parseImportNumber } from "@/features/products/products.import.rules";

const BLING_HEADER = ["ID", "Código", "Descrição", "Unidade", "NCM", "Origem", "Preço", "Situação", "Estoque", "Preço de custo", "GTIN/EAN", "Estoque minimo", "Categoria do produto"];

describe("mapColumns", () => {
  it("reconhece as colunas da exportação do Bling", () => {
    const columns = mapColumns(BLING_HEADER);
    expect(columns).toMatchObject({ sku: 1, name: 2, unit: 3, ncm: 4, origin: 5, price: 6, status: 7, stock: 8, costPrice: 9, barcode: 10, minStock: 11, category: 12 });
    expect(getMissingColumns(columns)).toEqual([]);
  });

  it("avisa quando falta nome ou preço", () => {
    expect(getMissingColumns(mapColumns(["sku", "estoque"]))).toEqual(["Descrição (nome do produto)", "Preço"]);
  });
});

describe("parseImportNumber", () => {
  it("entende formato brasileiro e com ponto", () => {
    expect(parseImportNumber("1.234,56")).toBe(1234.56);
    expect(parseImportNumber("R$ 12,5")).toBe(12.5);
    expect(parseImportNumber("12.50")).toBe(12.5);
    expect(parseImportNumber("")).toBeNull();
    expect(parseImportNumber("abc")).toBeNull();
  });
});

describe("buildImportRows", () => {
  const columns = mapColumns(BLING_HEADER);

  it("monta o produto e deixa em branco o código fiscal inválido", () => {
    const [row] = buildImportRows(
      [BLING_HEADER, ["1", "CAM-01", "Camisa polo", "pc", "6109.10.00", "0", "49,90", "Ativo", "10,000", "20,00", "123", "2", "Roupas >> Camisas"]],
      columns,
    );
    expect(row.errors).toEqual([]);
    expect(row.data).toMatchObject({ sku: "CAM-01", name: "Camisa polo", unit: "PC", ncm: "61091000", price: 49.9, stock: 10, costPrice: 20, barcode: "", minStock: 2, status: "active" });
    expect(row.categoryPath).toEqual(["Roupas", "Camisas"]);
    expect(row.warnings[0]).toContain("Código de barras");
  });

  it('"SEM GTIN" do Bling fica em branco sem aviso', () => {
    const [row] = buildImportRows([BLING_HEADER, ["1", "XX", "Item", "UN", "", "0", "5", "", "", "", "SEM GTIN", "", ""]], columns);
    expect(row.data?.barcode).toBe("");
    expect(row.warnings).toEqual([]);
  });

  it("aponta erro de preço e código repetido", () => {
    const rows = buildImportRows(
      [BLING_HEADER, ["1", "AA", "Produto A", "UN", "", "0", "0", "Ativo", "0", "", "", "", ""], ["2", "BB", "Produto B", "UN", "", "0", "5", "", "", "", "", "", ""], ["3", "bb", "Outro", "UN", "", "0", "5", "", "", "", "", "", ""]],
      columns,
    );
    expect(rows[0].errors[0]).toContain("preço");
    expect(rows[0].line).toBe(2);
    expect(rows[1].errors).toEqual([]);
    expect(rows[2].errors[0]).toContain("mais de uma vez");
  });
});

describe("splitCategoryPath", () => {
  it("aceita >> e ›, sem quebrar nomes com barra", () => {
    expect(splitCategoryPath("Cama/Mesa › Toalhas")).toEqual(["Cama/Mesa", "Toalhas"]);
    expect(splitCategoryPath("")).toEqual([]);
  });
});
