import { describe, expect, it } from "vitest";

import { getCorrectionProblem, getCorrectionStartText } from "@/features/fiscal/fiscal.correction.rules";

describe("carta de correção", () => {
  it("confere o tamanho do texto", () => {
    expect(getCorrectionProblem("curto")).toMatch(/15 letras/);
    expect(getCorrectionProblem("a".repeat(1001))).toMatch(/1000/);
    expect(getCorrectionProblem("Onde se lê caixa azul, leia caixa verde")).toBeNull();
  });

  it("começa pela última carta, porque a nova substitui a anterior", () => {
    expect(getCorrectionStartText([])).toBe("");
    expect(getCorrectionStartText([{ correction: "Última" }, { correction: "Primeira" }])).toBe("Última");
  });
});
