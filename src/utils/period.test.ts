import { describe, expect, it } from "vitest";

import { formatMonthYear, formatSelection, monthSelection, presetSelection, shiftMonth, toDateRange } from "@/utils/period";

const NOW = new Date(2026, 11, 14, 15, 30);

describe("período das listas (como o Bling)", () => {
  it("atalhos", () => {
    expect(presetSelection("today", NOW)).toEqual({ from: "2026-12-14", to: "2026-12-14", preset: "today" });
    expect(presetSelection("yesterday", NOW)).toMatchObject({ from: "2026-12-13", to: "2026-12-13" });
    expect(presetSelection("7d", NOW)).toMatchObject({ from: "2026-12-08", to: "2026-12-14" });
    expect(presetSelection("30d", NOW)).toMatchObject({ from: "2026-11-15", to: "2026-12-14" });
    expect(presetSelection("this_month", NOW)).toMatchObject({ from: "2026-12-01", to: "2026-12-14" });
    expect(presetSelection("last_month", NOW)).toMatchObject({ from: "2026-11-01", to: "2026-11-30" });
    expect(presetSelection("this_year", NOW)).toMatchObject({ from: "2026-01-01", to: "2026-12-14" });
  });

  it("mês passado em janeiro é dezembro do ano anterior", () => {
    expect(presetSelection("last_month", new Date(2027, 0, 10))).toMatchObject({ from: "2026-12-01", to: "2026-12-31" });
  });

  it("mês inteiro, setas e nome do mês", () => {
    expect(monthSelection(2026, 1)).toEqual({ from: "2026-02-01", to: "2026-02-28" });
    expect(shiftMonth(2026, 11, 1)).toEqual({ year: 2027, month: 0 });
    expect(shiftMonth(2026, 0, -1)).toEqual({ year: 2025, month: 11 });
    expect(formatMonthYear(2026, 11)).toContain("dezembro");
  });

  it("intervalo inclui o último dia inteiro; datas trocadas são acertadas", () => {
    const range = toDateRange({ from: "2026-01-01", to: "2026-12-14" });
    expect(new Date(range.start).getDate()).toBe(1);
    expect(new Date(range.end).getDate()).toBe(15);
    expect(toDateRange({ from: "2026-12-14", to: "2026-01-01" })).toEqual(range);
  });

  it("texto do botão", () => {
    expect(formatSelection({ from: "2026-12-14", to: "2026-12-14" })).toBe("14/12/2026");
    expect(formatSelection({ from: "2026-01-01", to: "2026-12-14" })).toBe("01/01/2026 até 14/12/2026");
  });
});
