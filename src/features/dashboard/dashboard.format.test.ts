import { describe, expect, it } from "vitest";

import { formatOrderStatus, getOrderStatusClass } from "@/features/dashboard/dashboard.format";

describe("status do pedido no painel", () => {
  it("traduz os status conhecidos", () => {
    expect(formatOrderStatus("shipped")).toBe("Enviado");
  });

  it("mostra o status desconhecido como veio, com cor neutra", () => {
    expect(formatOrderStatus("returned")).toBe("returned");
    expect(getOrderStatusClass("returned")).toContain("slate");
  });
});
