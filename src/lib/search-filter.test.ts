import { describe, expect, it } from "vitest";

import { buildContainsFilter } from "@/lib/search-filter";

describe("buildContainsFilter", () => {
  it("põe o texto entre aspas em cada coluna", () => {
    expect(buildContainsFilter(["name", "sku"], "a,b (c)")).toBe('name.ilike."%a,b (c)%",sku.ilike."%a,b (c)%"');
  });

  it("escapa aspas e barra", () => {
    expect(buildContainsFilter(["name"], 'tv 32"')).toBe('name.ilike."%tv 32\\"%"');
  });
});
