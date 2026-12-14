import { describe, expect, it } from "vitest";

import { classifyAbc } from "@/features/reports/reports.abc.rules";

describe("classifyAbc", () => {
  it("separa por faturamento acumulado (80% / 95%)", () => {
    const items = [70, 15, 8, 4, 3].map((revenue) => ({ revenue }));
    expect(classifyAbc(items).map((item) => item.abcClass)).toEqual(["A", "A", "B", "B", "C"]);
  });

  it("um produto só é A", () => {
    expect(classifyAbc([{ revenue: 10 }])[0].abcClass).toBe("A");
  });

  it("sem faturamento tudo vira C", () => {
    expect(classifyAbc([{ revenue: 0 }, { revenue: 0 }]).map((item) => item.abcClass)).toEqual(["C", "C"]);
  });
});
