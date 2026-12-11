import { describe, expect, it } from "vitest";

import { summarizeCustomerOrders } from "@/features/orders/orders.history.rules";

describe("histórico do cliente", () => {
  it("soma as compras, ignora cancelados e conta os dias desde a última", () => {
    const summary = summarizeCustomerOrders(
      [
        { id: "1", orderNumber: 1, status: "completed", total: 100, createdAt: "2026-11-01T10:00:00Z" },
        { id: "2", orderNumber: 2, status: "cancelled", total: 999, createdAt: "2026-12-09T10:00:00Z" },
        { id: "3", orderNumber: 3, status: "pending", total: 50.5, createdAt: "2026-12-01T10:00:00Z" },
      ],
      new Date("2026-12-11T10:00:00Z"),
    );

    expect(summary).toEqual({
      orderCount: 2,
      totalSpent: 150.5,
      averageTicket: 75.25,
      lastOrderAt: "2026-12-01T10:00:00Z",
      daysSinceLastOrder: 10,
    });
  });

  it("cliente sem compras", () => {
    expect(summarizeCustomerOrders([])).toEqual({
      orderCount: 0, totalSpent: 0, averageTicket: 0, lastOrderAt: null, daysSinceLastOrder: null,
    });
  });
});
