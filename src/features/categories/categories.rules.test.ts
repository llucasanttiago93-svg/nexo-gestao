import { describe, expect, it } from "vitest";

import { buildCategoryOptions, getDeleteBlocker, getDescendantIds, validateCategory } from "@/features/categories/categories.rules";

import type { Category } from "@/features/categories/categories.types";

const category = (id: string, name: string, parentId: string | null = null, productCount = 0): Category => ({
  id,
  name,
  parentId,
  productCount,
  type: "product",
  createdAt: "2026-12-14T00:00:00Z",
});

const list = [
  category("cabelo", "Cabelo"),
  category("sham", "Shampoos", "cabelo", 3),
  category("acess", "Acessórios"),
  category("masc", "Máscaras", "cabelo"),
  category("hid", "Hidratação", "masc"),
];

describe("buildCategoryOptions", () => {
  it("põe cada principal seguida das subcategorias, em ordem alfabética", () => {
    expect(buildCategoryOptions(list).map((option) => option.label)).toEqual([
      "Acessórios",
      "Cabelo",
      "Cabelo › Máscaras",
      "Cabelo › Máscaras › Hidratação",
      "Cabelo › Shampoos",
    ]);
  });

  it("marca profundidade, filhos e quantidade de produtos", () => {
    const cabelo = buildCategoryOptions(list).find((option) => option.id === "cabelo");
    const shampoos = buildCategoryOptions(list).find((option) => option.id === "sham");

    expect(cabelo).toMatchObject({ depth: 0, hasChildren: true });
    expect(shampoos).toMatchObject({ depth: 1, hasChildren: false, productCount: 3 });
  });

  it("subcategoria sem o pai aparece como principal", () => {
    expect(buildCategoryOptions([category("x", "Solta", "sumiu")])[0]).toMatchObject({ label: "Solta", depth: 0 });
  });
});

describe("validateCategory", () => {
  it("exige nome", () => {
    expect(validateCategory({ name: "  ", parentId: null }, list)).toBe("Digite o nome da categoria.");
  });

  it("não deixa repetir o nome no mesmo lugar, sem ligar para maiúsculas e acentos", () => {
    expect(validateCategory({ name: "shampoos", parentId: "cabelo" }, list)).toContain("Já existe");
    expect(validateCategory({ name: "acessorios", parentId: null }, list)).toContain("Já existe");
  });

  it("deixa o mesmo nome em outro lugar", () => {
    expect(validateCategory({ name: "Shampoos", parentId: null }, list)).toBeNull();
  });

  it("ao renomear, não conta a própria categoria como repetida", () => {
    expect(validateCategory({ name: "Shampoos", parentId: "cabelo" }, list, "sham")).toBeNull();
  });

  it("não deixa a categoria ficar dentro dela mesma ou de uma subcategoria dela", () => {
    expect(validateCategory({ name: "Cabelo", parentId: "hid" }, list, "cabelo")).toContain("dentro dela mesma");
    expect(validateCategory({ name: "Cabelo", parentId: "cabelo" }, list, "cabelo")).toContain("dentro dela mesma");
  });
});

describe("exclusão", () => {
  it("bloqueia quem tem subcategorias", () => {
    expect(getDeleteBlocker(list, "cabelo")).toContain("2 subcategorias");
    expect(getDeleteBlocker(list, "masc")).toContain("1 subcategoria");
    expect(getDeleteBlocker(list, "sham")).toBeNull();
  });

  it("acha todas as subcategorias, em qualquer nível", () => {
    expect([...getDescendantIds(list, "cabelo")].sort()).toEqual(["cabelo", "hid", "masc", "sham"]);
  });
});
