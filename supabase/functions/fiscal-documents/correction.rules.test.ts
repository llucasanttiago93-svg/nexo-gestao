import { describe, expect, it } from "vitest";

import { isCorrectionAccepted, nextCorrectionSequence, normalizeCorrection } from "./correction.rules.ts";

describe("carta de correção", () => {
  it("exige pelo menos 15 letras e junta as linhas", () => {
    expect(normalizeCorrection("curto")).toBeNull();
    expect(normalizeCorrection("  Onde se lê\ncaixa azul,\n leia caixa verde ")).toBe("Onde se lê caixa azul, leia caixa verde");
    expect(normalizeCorrection("a".repeat(1200))?.length).toBe(1000);
  });

  it("numera as cartas até 20", () => {
    expect(nextCorrectionSequence(null)).toBe(1);
    expect(nextCorrectionSequence(3)).toBe(4);
    expect(nextCorrectionSequence(20)).toBeNull();
  });

  it("aceita os códigos 135 e 136", () => {
    expect(isCorrectionAccepted("135")).toBe(true);
    expect(isCorrectionAccepted("136")).toBe(true);
    expect(isCorrectionAccepted("573")).toBe(false);
    expect(isCorrectionAccepted(null)).toBe(false);
  });
});
