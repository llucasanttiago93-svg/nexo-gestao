import { describe, expect, it } from "vitest";

import { describeOpenedDay, isOpenSinceBeforeToday, localDay } from "@/features/pos/pos.session.rules";

const at = (day: number, hour: number) => new Date(2026, 11, day, hour, 0).toISOString();
const now = new Date(2026, 11, 16, 0, 5); // 16/12, meia-noite e cinco

describe("caixa de outro dia", () => {
  it("caixa aberto hoje cedo não pede nada", () => {
    expect(isOpenSinceBeforeToday(at(16, 0), now)).toBe(false);
  });

  it("passou da meia-noite: caixa de ontem pede para fechar ou manter", () => {
    expect(isOpenSinceBeforeToday(at(15, 23), now)).toBe(true);
    expect(isOpenSinceBeforeToday(at(10, 9), now)).toBe(true);
  });

  it("diz ontem ou a data", () => {
    expect(describeOpenedDay(at(15, 9), now)).toBe("ontem");
    expect(describeOpenedDay(at(14, 9), now)).toBe("14/12");
  });

  it("dia no horário local", () => {
    expect(localDay(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });
});
