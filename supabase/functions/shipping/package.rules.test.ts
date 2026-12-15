import { describe, expect, it } from "vitest";

import { getPackageProblem, readPackage } from "./package.rules.ts";

const box = { weightKg: 0.5, widthCm: 15, heightCm: 10, lengthCm: 20 };

describe("caixa do envio", () => {
  it("lê números com vírgula", () => {
    expect(readPackage({ weightKg: "0,5", widthCm: 15, heightCm: "10", lengthCm: 20 })).toEqual(box);
  });

  it("aceita caixa dentro dos limites e recusa o que os Correios não aceitam", () => {
    expect(getPackageProblem(box)).toBeNull();
    expect(getPackageProblem({ ...box, weightKg: 0 })).toContain("peso");
    expect(getPackageProblem({ ...box, weightKg: 31 })).toContain("30 kg");
    expect(getPackageProblem({ ...box, heightCm: 0 })).toContain("altura");
    expect(getPackageProblem({ ...box, lengthCm: 101 })).toContain("100 cm");
    expect(getPackageProblem({ ...box, widthCm: 90, heightCm: 30, lengthCm: 90 })).toContain("200 cm");
  });
});
