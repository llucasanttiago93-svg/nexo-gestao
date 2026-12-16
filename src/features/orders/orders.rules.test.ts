import { describe, expect, it } from "vitest";

import { canChargeOrder, canEditOpenOrder, getOpenOrderError, getStatusChangeWarning, parseStatusFilter } from "@/features/orders/orders.rules";

describe("cobrar pedido por PIX", () => {
  it("cobra pedido ativo que ainda não foi pago", () => {
    expect(canChargeOrder({ status: "pending", paymentStatus: "pending", total: 10 })).toBe(true);
    expect(canChargeOrder({ status: "completed", paymentStatus: "partially_paid", total: 10 })).toBe(true);
  });

  it("não cobra pedido pago, cancelado ou sem valor", () => {
    expect(canChargeOrder({ status: "pending", paymentStatus: "paid", total: 10 })).toBe(false);
    expect(canChargeOrder({ status: "cancelled", paymentStatus: "pending", total: 10 })).toBe(false);
    expect(canChargeOrder({ status: "pending", paymentStatus: "pending", total: 0 })).toBe(false);
  });
});

describe("getStatusChangeWarning", () => {
  it("avisa do estorno ao cancelar pedido pago", () => {
    expect(getStatusChangeWarning({ status: "completed", paymentStatus: "paid" }, "cancelled")).toContain("estorno");
  });
  it("avisa da cobrança ao cancelar pedido não pago", () => {
    expect(getStatusChangeWarning({ status: "pending", paymentStatus: "pending" }, "cancelled")).toContain("cobrança em aberto");
  });
  it("avisa ao reativar", () => {
    expect(getStatusChangeWarning({ status: "cancelled", paymentStatus: "refunded" }, "pending")).toContain("Reativar");
  });
  it("não pergunta nas mudanças comuns", () => {
    expect(getStatusChangeWarning({ status: "pending", paymentStatus: "pending" }, "shipped")).toBeNull();
  });
});

describe("situação vinda do link da lista de pedidos", () => {
  it("abre em Em aberto quando não diz nada ou diz algo que não existe", () => {
    expect(parseStatusFilter(null)).toBe("open");
    expect(parseStatusFilter("qualquer")).toBe("open");
  });

  it("o link do painel (pending) mostra todos os que ainda não saíram", () => {
    expect(parseStatusFilter("pending")).toBe("open");
  });

  it("aceita as abas da tela", () => {
    expect(parseStatusFilter("shipped")).toBe("shipped");
    expect(parseStatusFilter("all")).toBe("all");
  });
});

describe("canEditOpenOrder", () => {
  it("deixa mudar pedido em aberto ou confirmado sem nada recebido", () => {
    expect(canEditOpenOrder({ status: "pending", paymentStatus: "pending" })).toBe(true);
    expect(canEditOpenOrder({ status: "confirmed", paymentStatus: "pending" })).toBe(true);
  });

  it("não deixa mudar pedido que já recebeu, saiu ou foi cancelado", () => {
    expect(canEditOpenOrder({ status: "pending", paymentStatus: "partially_paid" })).toBe(false);
    expect(canEditOpenOrder({ status: "processing", paymentStatus: "pending" })).toBe(false);
    expect(canEditOpenOrder({ status: "completed", paymentStatus: "paid" })).toBe(false);
    expect(canEditOpenOrder({ status: "cancelled", paymentStatus: "pending" })).toBe(false);
  });
});

describe("getOpenOrderError", () => {
  const ok = { itemsCount: 2, subtotal: 100, discount: 10, shipping: 20 };

  it("aceita pedido com produto e valores certos", () => {
    expect(getOpenOrderError(ok)).toBeNull();
  });

  it("recusa pedido sem produto, desconto acima do subtotal ou frete negativo", () => {
    expect(getOpenOrderError({ ...ok, itemsCount: 0 })).toContain("produto");
    expect(getOpenOrderError({ ...ok, discount: 150 })).toContain("desconto");
    expect(getOpenOrderError({ ...ok, shipping: -1 })).toContain("frete");
  });
});
