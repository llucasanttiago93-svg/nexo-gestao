import { describe, expect, it } from "vitest";

import { matchesText } from "@/utils/text-search";

describe("matchesText", () => {
  it("acha sem acento e sem maiúscula", () => {
    expect(matchesText("joao", ["João Silva", null])).toBe(true);
    expect(matchesText("SHAMPOO", ["shampoo 300ml"])).toBe(true);
  });

  it("termo vazio aceita tudo; termo diferente não", () => {
    expect(matchesText("  ", ["x"])).toBe(true);
    expect(matchesText("creme", ["shampoo", undefined])).toBe(false);
  });
});
