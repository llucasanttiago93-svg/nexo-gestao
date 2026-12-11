import { describe, expect, it } from "vitest";

import { addMarketplace, getMarketplaceProblem, removeMarketplace, toIntermediary } from "@/features/fiscal/fiscal.marketplace.rules";
import { mapMarketplaces } from "@/features/fiscal/repositories/fiscal-settings.mapper";

const valid = { name: "Mercado Livre", cnpj: "11.222.333/0001-81", sellerId: "LOJAEXEMPLO" };

describe("marketplaces", () => {
  it("confere nome, CNPJ e loja", () => {
    expect(getMarketplaceProblem({ ...valid, name: " " }, [])).toMatch(/nome/);
    expect(getMarketplaceProblem({ ...valid, cnpj: "11.222.333/0001-00" }, [])).toMatch(/CNPJ/);
    expect(getMarketplaceProblem({ ...valid, sellerId: "" }, [])).toMatch(/loja/);
    expect(getMarketplaceProblem(valid, [])).toBeNull();
  });

  it("guarda o CNPJ só com números e remove pelo id", () => {
    const list = addMarketplace([], valid, "m1");
    expect(list).toEqual([{ id: "m1", name: "Mercado Livre", cnpj: "11222333000181", sellerId: "LOJAEXEMPLO" }]);
    expect(removeMarketplace(list, "m1")).toEqual([]);
  });

  it("vira o intermediador da nota", () => {
    const list = addMarketplace([], valid, "m1");
    expect(toIntermediary(list, "m1")).toEqual({ cnpj: "11222333000181", sellerId: "LOJAEXEMPLO" });
    expect(toIntermediary(list, "outro")).toBeNull();
    expect(toIntermediary(list, null)).toBeNull();
  });

  it("lê a lista do banco ignorando itens estragados", () => {
    expect(mapMarketplaces(null)).toEqual([]);
    expect(mapMarketplaces([{ id: "m1", name: "Shopee", cnpj: "1", sellerId: "x" }, { name: "sem id" }, 5])).toHaveLength(1);
  });
});
