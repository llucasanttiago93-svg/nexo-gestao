import { describe, expect, it } from "vitest";

import { isRepeatedReport, type ErrorReport } from "@/lib/error-reporting";

function report(overrides: Partial<ErrorReport> = {}): ErrorReport {
  return {
    screen: "/products",
    action: "Carregar dados: products",
    message: "Não foi possível carregar os produtos.",
    technicalDetail: "[500] timeout",
    userAgent: "teste",
    ...overrides,
  };
}

describe("isRepeatedReport", () => {
  it("registra a primeira vez e ignora o mesmo erro no mesmo minuto", () => {
    const first = report({ screen: "/repeat-a" });

    expect(isRepeatedReport(first, 1_000)).toBe(false);
    expect(isRepeatedReport(first, 30_000)).toBe(true);
  });

  it("registra de novo depois de um minuto", () => {
    const first = report({ screen: "/repeat-b" });

    expect(isRepeatedReport(first, 1_000)).toBe(false);
    expect(isRepeatedReport(first, 62_000)).toBe(false);
  });

  it("erros diferentes são registrados separadamente", () => {
    expect(isRepeatedReport(report({ screen: "/repeat-c" }), 1_000)).toBe(false);
    expect(isRepeatedReport(report({ screen: "/repeat-c", technicalDetail: "outro" }), 1_000)).toBe(false);
  });
});
