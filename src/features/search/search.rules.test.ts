import { describe, expect, it } from "vitest";

import { matchPages, moveSelection, normalizeSearch } from "@/features/search/search.rules";

const PAGES = [
  { to: "/quotes", label: "Orçamentos" },
  { to: "/orders", label: "Pedidos de venda" },
  { to: "/finance", label: "Contas e lançamentos" },
];

describe("busca rápida", () => {
  it("ignora acento e maiúsculas", () => {
    expect(normalizeSearch(" ORÇAMENTO ")).toBe("orcamento");
    expect(matchPages(PAGES, "orcam").map((page) => page.to)).toEqual(["/quotes"]);
  });

  it("não lista nada com a busca vazia", () => {
    expect(matchPages(PAGES, "  ")).toEqual([]);
  });

  it("as setas dão a volta na lista", () => {
    expect(moveSelection(2, 3, 1)).toBe(0);
    expect(moveSelection(0, 3, -1)).toBe(2);
    expect(moveSelection(0, 0, 1)).toBe(0);
  });
});
