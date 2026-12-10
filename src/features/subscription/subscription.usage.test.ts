import { describe, expect, it } from "vitest";

import {
  formatUsage,
  getUsageLevel,
  getUsagePercent,
} from "@/features/subscription/subscription.usage";

describe("uso do plano", () => {
  it("calcula a porcentagem usada", () => {
    expect(getUsagePercent({ resource: "products", used: 150, limit: 300 })).toBe(50);
  });

  it("não passa de 100%", () => {
    expect(getUsagePercent({ resource: "products", used: 400, limit: 300 })).toBe(100);
  });

  it("sem limite fica em 0% e normal", () => {
    const usage = { resource: "orders" as const, used: 5000, limit: null };
    expect(getUsagePercent(usage)).toBe(0);
    expect(getUsageLevel(usage)).toBe("ok");
  });

  it("avisa perto do limite e no limite", () => {
    expect(getUsageLevel({ resource: "users", used: 8, limit: 10 })).toBe("warning");
    expect(getUsageLevel({ resource: "users", used: 3, limit: 3 })).toBe("full");
  });

  it("formata o texto do uso", () => {
    expect(formatUsage({ resource: "products", used: 120, limit: 300 })).toBe("120 de 300");
    expect(formatUsage({ resource: "orders", used: 7, limit: null })).toBe("7 (sem limite)");
  });
});
