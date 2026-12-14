import { describe, expect, it } from "vitest";

import { buildReportExportRows, buildReportFileName } from "@/features/reports/reports.export";

const filters = { startDate: "2026-12-01", endDate: "2026-12-31" };

describe("exportação dos relatórios", () => {
  it("inclui as vendas por produto e por cliente", () => {
    const rows = buildReportExportRows({
      filters,
      products: [
        { productId: "p1", productName: "Camisa", sku: "C1", quantity: 2, revenue: 100, cost: 40, grossProfit: 60, margin: 60, abcClass: "A" },
      ],
      customers: [{ customerId: "c1", customerName: "Ana", orders: 1, revenue: 100 }],
    });

    expect(rows).toContainEqual(["Camisa", "C1", 2, 100, 40, 60, 60, "A"]);
    expect(rows).toContainEqual(["Ana", 1, 100]);
  });

  it("arredonda valores em centavos", () => {
    const rows = buildReportExportRows({
      filters,
      products: [],
      customers: [{ customerId: "c1", customerName: "Ana", orders: 1, revenue: 10.005 + 0.001 }],
    });

    expect(rows).toContainEqual(["Ana", 1, 10.01]);
  });

  it("nomeia o arquivo pelo período", () => {
    expect(buildReportFileName(filters)).toBe("relatorio-2026-12-01-a-2026-12-31.csv");
  });
});
