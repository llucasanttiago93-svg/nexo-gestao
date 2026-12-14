import { describe, expect, it } from "vitest";

import { buildDashboardAlerts, summarizeDue } from "@/features/dashboard/dashboard.alerts.rules";

const money = (value: number) => `R$ ${value.toFixed(2)}`;

describe("summarizeDue", () => {
  it("separa atrasadas e de hoje, pelo valor que falta", () => {
    const summary = summarizeDue(
      [
        { amount: 100, paid_amount: 40, due_date: "2026-12-01" },
        { amount: 50, paid_amount: 0, due_date: "2026-12-14" },
        { amount: 30, paid_amount: 30, due_date: "2026-12-10" },
      ],
      "2026-12-14",
    );
    expect(summary).toEqual({ overdueCount: 1, overdueTotal: 60, todayCount: 1, todayTotal: 50 });
  });
});

describe("buildDashboardAlerts", () => {
  it("sem pendências, sem avisos", () => {
    expect(buildDashboardAlerts({ payables: null, receivables: null, staleSessions: 0, formatCurrency: money })).toEqual([]);
  });

  it("atrasadas primeiro e textos no singular", () => {
    const alerts = buildDashboardAlerts({
      payables: { overdueCount: 1, overdueTotal: 60, todayCount: 2, todayTotal: 10 },
      receivables: null,
      staleSessions: 1,
      formatCurrency: money,
    });
    expect(alerts.map((alert) => alert.id)).toEqual(["pay-overdue", "pay-today", "stale-session"]);
    expect(alerts[0].text).toContain("1 conta venceu");
    expect(alerts[1].text).toContain("2 contas vencem");
  });
});
