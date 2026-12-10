import { describe, expect, it } from "vitest";

import { formatDateValue } from "@/features/settings/services/settings.format.service";

describe("formatDateValue", () => {
  it("mostra data sem hora no mesmo dia, sem voltar um dia pelo fuso", () => {
    expect(formatDateValue("2026-12-10", "DD/MM/YYYY", "America/Sao_Paulo")).toBe("10/12/2026");
  });

  it("converte data com hora para o fuso da empresa", () => {
    expect(formatDateValue("2026-12-10T01:00:00Z", "DD/MM/YYYY", "America/Sao_Paulo")).toBe("09/12/2026");
  });

  it("respeita o formato escolhido", () => {
    expect(formatDateValue("2026-12-10", "MM/DD/YYYY", "UTC")).toBe("12/10/2026");
    expect(formatDateValue("2026-12-10", "YYYY-MM-DD", "UTC")).toBe("2026-12-10");
  });

  it("mostra traço para valor inválido", () => {
    expect(formatDateValue("abc", "DD/MM/YYYY", "UTC")).toBe("-");
  });
});
