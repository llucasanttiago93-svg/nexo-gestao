import { describe, expect, it } from "vitest";

import {
  buildCombinations,
  buildVariationDrafts,
  buildVariationSku,
  formatVariationLabel,
  parseAttributeValues,
} from "@/features/products/products.variations";

describe("parseAttributeValues", () => {
  it("separa por vírgula, tira espaços, vazios e repetidos", () => {
    expect(parseAttributeValues(" Azul, Preto,, azul ")).toEqual(["Azul", "Preto"]);
  });
});

describe("buildCombinations", () => {
  it("combina todos os valores de todos os atributos", () => {
    const combinations = buildCombinations([
      { name: "Cor", values: ["Azul", "Preto"] },
      { name: "Tamanho", values: ["P", "M", "G"] },
    ]);

    expect(combinations).toHaveLength(6);
    expect(combinations[0]).toEqual({ Cor: "Azul", Tamanho: "P" });
    expect(combinations[5]).toEqual({ Cor: "Preto", Tamanho: "G" });
  });

  it("sem atributos não gera nada", () => {
    expect(buildCombinations([])).toEqual([]);
  });
});

describe("SKU e nome", () => {
  it("monta o SKU sem acento e em maiúsculas", () => {
    expect(buildVariationSku("CAM-01", { Cor: "Azul Marinho", Tamanho: "GG" })).toBe("CAM-01-AZULMA-GG");
    expect(buildVariationSku("CAM", { Cor: "Limão" })).toBe("CAM-LIMAO");
  });

  it("mostra os valores separados por barra", () => {
    expect(formatVariationLabel({ Cor: "Azul", Tamanho: "M" })).toBe("Azul / M");
    expect(formatVariationLabel(null)).toBe("");
  });
});

describe("buildVariationDrafts", () => {
  const parent = { name: "Camiseta", sku: "CAM" };
  const inputs = [
    { name: "Cor", values: "Azul, Preto" },
    { name: "", values: "ignorado" },
    { name: "Tamanho", values: "M" },
  ];

  it("cria nome e SKU de cada combinação e ignora atributo sem nome", () => {
    expect(buildVariationDrafts(parent, inputs, [])).toEqual([
      { attributes: { Cor: "Azul", Tamanho: "M" }, name: "Camiseta - Azul / M", sku: "CAM-AZUL-M" },
      { attributes: { Cor: "Preto", Tamanho: "M" }, name: "Camiseta - Preto / M", sku: "CAM-PRETO-M" },
    ]);
  });

  it("não repete variações que já existem (sem diferenciar maiúsculas)", () => {
    const existing = [{ variationAttributes: { Cor: "azul", Tamanho: "m" } }];

    expect(buildVariationDrafts(parent, inputs, existing).map((draft) => draft.sku)).toEqual(["CAM-PRETO-M"]);
  });
});
