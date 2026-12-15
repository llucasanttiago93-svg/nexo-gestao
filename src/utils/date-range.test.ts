import { describe, expect, it } from "vitest";

import {
  formatMonthYear,
  getDatePeriodRange,
  getDayRange,
  getPeriodRange,
  getSamePeriodLastMonth,
  shiftMonth,
} from "@/utils/date-range";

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

describe("período escolhido na tela", () => {
  it("mês inteiro e virada de ano nas setas", () => {
    const range = getDatePeriodRange({ kind: "month", year: 2026, month: 11 })!;
    expect(new Date(range.start).getDate()).toBe(1);
    expect(new Date(range.end).getMonth()).toBe(0);
    expect(shiftMonth(2026, 11, 1)).toEqual({ year: 2027, month: 0 });
    expect(shiftMonth(2026, 0, -1)).toEqual({ year: 2025, month: 11 });
  });

  it("de 01/01 até hoje inclui o dia de hoje inteiro; datas trocadas são acertadas", () => {
    const range = getDatePeriodRange({ kind: "range", from: "2026-01-01", to: "2026-12-14" })!;
    expect(new Date(range.start).getMonth()).toBe(0);
    expect(new Date(range.end).getDate()).toBe(15);
    expect(getDatePeriodRange({ kind: "range", from: "2026-12-14", to: "2026-01-01" })).toEqual(range);
    expect(getDatePeriodRange({ kind: "all" })).toBeNull();
  });

  it("nome do mês", () => {
    expect(formatMonthYear(2026, 11)).toContain("dezembro");
  });
});
