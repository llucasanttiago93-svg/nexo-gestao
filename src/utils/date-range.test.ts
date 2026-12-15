import { describe, expect, it } from "vitest";

import { getDayRange, getPeriodRange, getSamePeriodLastMonth } from "@/utils/date-range";

const NOW = new Date(2026, 11, 14, 15, 30);

describe("getPeriodRange", () => {
  it("sem filtro para qualquer data", () => {
    expect(getPeriodRange("all", NOW)).toBeNull();
  });

  it("hoje vai da meia-noite até a meia-noite seguinte", () => {
    const range = getPeriodRange("today", NOW)!;
    expect(new Date(range.start)).toEqual(new Date(2026, 11, 14));
    expect(new Date(range.end)).toEqual(new Date(2026, 11, 15));
  });

  it("7 dias inclui hoje e os 6 anteriores", () => {
    expect(new Date(getPeriodRange("7d", NOW)!.start)).toEqual(new Date(2026, 11, 8));
  });

  it("mês passado vira o ano em janeiro", () => {
    const range = getPeriodRange("last_month", new Date(2027, 0, 10))!;
    expect(new Date(range.start)).toEqual(new Date(2026, 11, 1));
    expect(new Date(range.end)).toEqual(new Date(2027, 0, 1));
  });
});

describe("getSamePeriodLastMonth", () => {
  it("vai do dia 1 até o mesmo dia do mês passado", () => {
    const range = getSamePeriodLastMonth(NOW);
    expect(new Date(range.start)).toEqual(new Date(2026, 10, 1));
    expect(new Date(range.end)).toEqual(new Date(2026, 10, 15));
  });

  it("não passa do fim do mês passado (31/03 compara com fevereiro inteiro)", () => {
    const range = getSamePeriodLastMonth(new Date(2027, 2, 31));
    expect(new Date(range.end)).toEqual(new Date(2027, 2, 1));
  });
});

describe("getDayRange", () => {
  it("ontem", () => {
    const range = getDayRange(-1, NOW);
    expect(new Date(range.start)).toEqual(new Date(2026, 11, 13));
    expect(new Date(range.end)).toEqual(new Date(2026, 11, 14));
  });
});
