import { describe, expect, it } from "vitest";

import {
  buildCashFlowSeries,
  summarizeReturns,
  buildPaymentTotals,
  fillPaidOrders,
  groupRevenueByDay,
  summarizePayables,
  uniqueIds,
} from "@/features/reports/services/reports.calculations";
import {
  calculateCostOfGoods,
  groupCategorySales,
  groupPaymentMethods,
  groupProductSales,
} from "@/features/reports/services/reports.sales.calculations";

import type { ReportOrderItemRow, ReportOrderRow } from "@/features/reports/repositories/report-orders.repository";

function pedido(id: string, total: number, extra: Partial<ReportOrderRow> = {}): ReportOrderRow {
  return {
    id,
    customer_id: null,
    payment_method: null,
    total,
    discount: 0,
    shipping: 0,
    created_at: "2026-01-10T12:00:00",
    status: "completed",
    payment_status: "paid",
    ...extra,
  };
}

function item(order_id: string, product_id: string | null, quantity: number, total_price: number): ReportOrderItemRow {
  return { order_id, product_id, product_name: product_id ?? "Avulso", sku: null, quantity, unit_price: 0, total_price };
}

describe("pagamentos por pedido", () => {
  it("soma o recebido e o que falta receber, ignorando contas canceladas", () => {
    const totals = buildPaymentTotals(
      [
        { id: "r1", order_id: "o1", total_amount: 300, status: "partially_paid" },
        { id: "r2", order_id: "o1", total_amount: 50, status: "cancelled" },
        { id: "r3", order_id: "o2", total_amount: 80, status: "open" },
      ],
      [
        { receivable_id: "r1", amount: 100, paid_amount: 100, status: "paid" },
        { receivable_id: "r1", amount: 200, paid_amount: 50, status: "partially_paid" },
      ],
    );

    expect(totals.get("o1")).toEqual({ received: 150, receivable: 150 });
    // Sem parcelas, vale o valor total da conta.
    expect(totals.get("o2")).toEqual({ received: 0, receivable: 80 });
  });
});

describe("fillPaidOrders", () => {
  const order = (id: string, payment_status: string, total = 100) =>
    ({ id, payment_status, total, customer_id: null, payment_method: null, discount: 0, shipping: 0, created_at: "2026-12-15", status: "completed" });

  it("pedido pago sem conta a receber conta como recebido; com conta, vale a conta", () => {
    const totals = new Map([["o2", { received: 30, receivable: 70 }]]);
    const filled = fillPaidOrders(totals, [order("o1", "paid"), order("o2", "paid"), order("o3", "pending")]);
    expect(filled.get("o1")).toEqual({ received: 100, receivable: 0 });
    expect(filled.get("o2")).toEqual({ received: 30, receivable: 70 });
    expect(filled.has("o3")).toBe(false);
  });
});

describe("relatórios", () => {
  it("separa despesas pagas e a pagar (sem contar canceladas)", () => {
    expect(
      summarizePayables([
        { amount: 100, paid_amount: 100, status: "paid" },
        { amount: "40", paid_amount: "10", status: "partially_paid" },
        { amount: 60, paid_amount: 0, status: "cancelled" },
      ]),
    ).toEqual({ expenses: 140, paidExpenses: 110, payable: 30 });
  });

  it("agrupa o faturamento por dia, em ordem", () => {
    const pedidos = [
      pedido("o2", 50, { created_at: "2026-01-11T09:00:00" }),
      pedido("o1", 100),
      pedido("o3", 25),
    ];
    const totals = new Map([["o1", { received: 100, receivable: 0 }]]);

    expect(groupRevenueByDay(pedidos, totals)).toEqual([
      { date: "2026-01-10", revenue: 125, received: 100, orders: 2 },
      { date: "2026-01-11", revenue: 50, received: 0, orders: 1 },
    ]);
  });

  it("acumula o saldo do fluxo de caixa", () => {
    const serie = buildCashFlowSeries([
      { movement_date: "2026-01-01", type: "income", amount: 100, transfer_id: null },
      { movement_date: "2026-01-02", type: "expense", amount: 30, transfer_id: null },
      { movement_date: "2026-01-02", type: "income", amount: 10, transfer_id: null },
    ]);

    expect(serie.map((ponto) => ponto.balance)).toEqual([100, 80]);
  });

  it("calcula margem por produto usando o custo atual", () => {
    const custos = new Map([["p1", 20]]);
    const [produto] = groupProductSales([item("o1", "p1", 2, 100), item("o2", "p1", 1, 50)], custos);

    expect(produto).toMatchObject({ quantity: 3, revenue: 150, cost: 60, grossProfit: 90, margin: 60 });
    expect(calculateCostOfGoods([item("o1", "p1", 2, 100), item("o1", null, 5, 10)], custos)).toBe(40);
  });

  it("conta pedidos distintos por categoria", () => {
    const categorias = new Map([
      ["p1", { categoryId: "c1", categoryName: "Roupas" }],
      ["p2", { categoryId: "c1", categoryName: "Roupas" }],
    ]);
    const [roupas] = groupCategorySales(
      [item("o1", "p1", 1, 50), item("o1", "p2", 1, 30), item("o2", "p1", 1, 50)],
      categorias,
    );

    expect(roupas).toMatchObject({ categoryId: "c1", orders: 2, revenue: 130 });
  });

  it("agrupa por forma de pagamento, com 'Não informado' para vazio", () => {
    const resultado = groupPaymentMethods([
      pedido("o1", 100, { payment_method: "pix" }),
      pedido("o2", 30, { payment_method: "  " }),
      pedido("o3", 20, { payment_method: "pix" }),
    ]);

    expect(resultado).toEqual([
      { paymentMethod: "pix", orders: 2, revenue: 120 },
      { paymentMethod: "Não informado", orders: 1, revenue: 30 },
    ]);
  });

  it("venda dividida entra em cada forma com o valor da parte", () => {
    const resultado = groupPaymentMethods([
      pedido("o1", 100, { payment_method: "multiple", order_payments: [{ method: "cash", amount: 30 }, { method: "pix", amount: "70" }] }),
      pedido("o2", 50, { payment_method: "pix", order_payments: [{ method: "pix", amount: 50 }] }),
    ]);

    expect(resultado).toEqual([
      { paymentMethod: "pix", orders: 2, revenue: 120 },
      { paymentMethod: "cash", orders: 1, revenue: 30 },
    ]);
  });

  it("remove ids repetidos e vazios", () => {
    expect(uniqueIds(["a", null, "b", "a", ""])).toEqual(["a", "b"]);
  });
});

describe("summarizeReturns", () => {
  it("soma devoluções, separa o dinheiro devolvido e junta quantidades", () => {
    const result = summarizeReturns([
      { amount: "50", refund_method: "cash", order_return_items: [{ product_id: "p1", quantity: 1 }] },
      { amount: 30, refund_method: "none", order_return_items: [{ product_id: "p1", quantity: 2 }, { product_id: null, quantity: 1 }] },
      { amount: 20, refund_method: "credit", order_return_items: [] },
    ]);
    expect(result.returns).toBe(100);
    expect(result.refunded).toBe(50);
    expect(result.quantities.get("p1")).toBe(3);
  });
});
