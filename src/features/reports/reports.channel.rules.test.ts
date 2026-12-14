import { describe, expect, it } from "vitest";

import { groupSalesChannels } from "@/features/reports/reports.channel.rules";

describe("groupSalesChannels", () => {
  it("soma pedidos e valor por canal, maior primeiro; sem canal fica junto", () => {
    const result = groupSalesChannels([
      { sales_channel: "store", total: 50 },
      { sales_channel: "shopee", total: "120.50" },
      { sales_channel: "store", total: 30 },
      { sales_channel: null, total: 10 },
    ]);
    expect(result).toEqual([
      { channel: "shopee", orders: 1, revenue: 120.5 },
      { channel: "store", orders: 2, revenue: 80 },
      { channel: "", orders: 1, revenue: 10 },
    ]);
  });
});
