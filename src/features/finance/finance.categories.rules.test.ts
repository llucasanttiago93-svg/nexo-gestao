import { describe, expect, it } from "vitest";

import { groupFinanceCategories, validateFinanceCategory } from "@/features/finance/finance.categories.rules";

import type { FinanceCategory } from "@/features/finance/finance.types";

const category = (id: string, name: string, type: FinanceCategory["type"]): FinanceCategory => ({
  id, name, type, userId: "u", organizationId: "o", isActive: true, createdAt: "", updatedAt: "",
});

const LIST = [category("1", "Aluguel", "expense"), category("2", "Vendas", "income"), category("3", "Outros", "both")];

describe("validateFinanceCategory", () => {
  it("exige nome", () => {
    expect(validateFinanceCategory(" ", "expense", LIST)).toMatch(/Digite/);
  });

  it("barra nome repetido no mesmo tipo, sem diferenciar maiúsculas", () => {
    expect(validateFinanceCategory("aluguel ", "expense", LIST)).toMatch(/Já existe/);
  });

  it("aceita o mesmo nome em tipo diferente", () => {
    expect(validateFinanceCategory("Aluguel", "income", LIST)).toBeNull();
  });

  it("\"ambos\" conflita com qualquer tipo", () => {
    expect(validateFinanceCategory("Outros", "expense", LIST)).toMatch(/Já existe/);
  });

  it("ignora a própria categoria ao renomear", () => {
    expect(validateFinanceCategory("Aluguel", "expense", LIST, "1")).toBeNull();
  });
});

describe("groupFinanceCategories", () => {
  it("\"ambos\" aparece nas duas listas", () => {
    const groups = groupFinanceCategories(LIST);
    expect(groups.income.map((c) => c.name)).toEqual(["Vendas", "Outros"]);
    expect(groups.expense.map((c) => c.name)).toEqual(["Aluguel", "Outros"]);
  });
});
