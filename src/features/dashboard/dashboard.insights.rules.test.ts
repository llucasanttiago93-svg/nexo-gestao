import { describe, expect, it } from "vitest";

import {
  calculateGoalProgress,
  calculateGrossProfit,
  daysSince,
  describeBirthday,
} from "@/features/dashboard/dashboard.insights.rules";

describe("painel", () => {
  it("lucro bruto desconta custo e taxas", () => {
    expect(calculateGrossProfit(1000, 400, 35.5)).toBe(564.5);
  });

  it("meta: percentual, quanto falta e quanto vender por dia", () => {
    expect(calculateGoalProgress(15000, 30000, 16, 31)).toEqual({ percent: 50, remaining: 15000, perDay: 937.5 });
    expect(calculateGoalProgress(32000, 30000, 31, 31)).toEqual({ percent: 107, remaining: 0, perDay: 0 });
    expect(calculateGoalProgress(100, 0, 1, 31)).toBeNull();
  });

  it("aniversário de hoje e de amanhã", () => {
    expect(describeBirthday("2026-12-14", "2026-12-14")).toBe("Hoje");
    expect(describeBirthday("2026-12-15", "2026-12-14")).toBe("Amanhã");
    expect(describeBirthday("2026-12-18", "2026-12-14")).toContain("18/12");
  });

  it("dias desde a última compra", () => {
    expect(daysSince("2026-10-15T12:00:00Z", new Date("2026-12-14T12:00:00Z"))).toBe(60);
  });
});
