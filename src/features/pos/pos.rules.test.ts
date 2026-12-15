import { describe, expect, it } from "vitest";

import {
  addDaysIso,
  getSessionDifference,
  calculateChange,
  getCheckoutError,
  parseScanTerm,
  resolveDiscount,
  resolvePaymentRows,
  searchPosProducts,
  settlePayments,
  summarizeSession,
} from "@/features/pos/pos.rules";

import type { PosProduct, PosSessionSale } from "@/features/pos/pos.types";

const products: PosProduct[] = [
  { id: "1", name: "Camiseta Básica", sku: "CAM-01", barcode: null, price: 50, stock: 10 },
  { id: "2", name: "Calça Jeans", sku: "7891234567890", barcode: null, price: 120, stock: 5 },
  { id: "3", name: "Boné", sku: "BON-01", barcode: "7891000315507", price: 30, stock: 2 },
];

describe("busca do PDV", () => {
  it("acha pelo código de barras guardado no SKU", () => {
    expect(searchPosProducts(products, "7891234567890")[0].id).toBe("2");
  });

  it("acha pelo código de barras cadastrado no produto", () => {
    expect(searchPosProducts(products, "7891000315507").map((p) => p.id)).toEqual(["3"]);
  });

  it("acha por parte do nome, sem acento", () => {
    expect(searchPosProducts(products, "calca")[0].id).toBe("2");
  });

  it("busca vazia não traz nada", () => {
    expect(searchPosProducts(products, "  ")).toEqual([]);
  });
});

describe("multiplicador", () => {
  it("3*código = 3 unidades", () => {
    expect(parseScanTerm("3*7891000315507")).toEqual({ quantity: 3, term: "7891000315507" });
    expect(parseScanTerm("2x camiseta")).toEqual({ quantity: 2, term: "camiseta" });
  });

  it("sem multiplicador, 1 unidade", () => {
    expect(parseScanTerm("camiseta")).toEqual({ quantity: 1, term: "camiseta" });
  });
});

describe("desconto", () => {
  it("em reais ou em porcentagem, nunca acima do subtotal", () => {
    expect(resolveDiscount(200, 10, "percent")).toBe(20);
    expect(resolveDiscount(200, 15, "value")).toBe(15);
    expect(resolveDiscount(200, 500, "value")).toBe(200);
    expect(resolveDiscount(200, 150, "percent")).toBe(200);
    expect(resolveDiscount(200, -5, "value")).toBe(0);
  });
});

describe("pagamento", () => {
  it("troco só no dinheiro", () => {
    expect(calculateChange(80, 100)).toBe(20);
    expect(calculateChange(80, 50)).toBe(0);
  });

  it("dinheiro acima do total vira troco e a venda guarda só o devido", () => {
    expect(settlePayments(80, [{ method: "cash", amount: 100 }])).toEqual({
      payments: [{ method: "cash", amount: 80 }],
      remaining: 0,
      change: 20,
    });
  });

  it("pagamento dividido: cartão + dinheiro com troco", () => {
    const result = settlePayments(100, [
      { method: "credit_card", amount: 60 },
      { method: "cash", amount: 50 },
    ]);
    expect(result.payments).toEqual([
      { method: "credit_card", amount: 60 },
      { method: "cash", amount: 40 },
    ]);
    expect(result.change).toBe(10);
    expect(result.remaining).toBe(0);
  });

  it("mostra o que falta", () => {
    expect(settlePayments(100, [{ method: "pix", amount: 30 }]).remaining).toBe(70);
  });
});

describe("conferência antes de finalizar", () => {
  const base = { itemsCount: 1, subtotal: 100, discount: 0, total: 100, hasSession: true, hasCustomer: false, entries: [{ method: "cash" as const, amount: 100 }] };

  it("tudo certo", () => {
    expect(getCheckoutError(base)).toBeNull();
  });

  it("pede caixa aberto, itens e pagamento completo", () => {
    expect(getCheckoutError({ ...base, hasSession: false })).toContain("Abra o caixa");
    expect(getCheckoutError({ ...base, itemsCount: 0 })).toContain("produto");
    expect(getCheckoutError({ ...base, entries: [{ method: "pix", amount: 40 }] })).toContain("falta receber 60,00");
  });

  it("frete entra no total e não pode ser negativo", () => {
    expect(getCheckoutError({ ...base, shipping: 15, total: 115, entries: [{ method: "pix", amount: 115 }] })).toBeNull();
    expect(getCheckoutError({ ...base, shipping: -1 })).toBe("O frete não pode ser negativo.");
  });

  it("fiado exige cliente", () => {
    const fiado = { ...base, entries: [{ method: "on_account" as const, amount: 100 }] };
    expect(getCheckoutError(fiado)).toContain("escolha o cliente");
    expect(getCheckoutError({ ...fiado, hasCustomer: true })).toBeNull();
  });

  it("cartão acima do total não pode", () => {
    expect(getCheckoutError({ ...base, entries: [{ method: "debit_card", amount: 120 }] })).toContain("Só o dinheiro tem troco");
  });

  it("desconto maior que o subtotal não pode", () => {
    expect(getCheckoutError({ ...base, discount: 150 })).toContain("desconto");
  });
});

describe("resumo do caixa", () => {
  const sale = (total: number, payments: PosSessionSale["payments"], status = "completed"): PosSessionSale => ({
    orderId: String(total),
    orderNumber: 1,
    total,
    status,
    createdAt: "2026-12-14T10:00:00Z",
    payments,
  });

  it("soma por forma, ignora canceladas e calcula o dinheiro esperado", () => {
    const summary = summarizeSession(
      { openingAmount: 50 },
      [
        sale(100, [{ method: "cash", amount: 100 }]),
        sale(80, [{ method: "pix", amount: 30 }, { method: "cash", amount: 50 }]),
        sale(999, [{ method: "cash", amount: 999 }], "cancelled"),
      ],
      [
        { id: "a", type: "withdrawal", amount: 120, reason: "Depósito", createdAt: "" },
        { id: "b", type: "supply", amount: 20, reason: null, createdAt: "" },
      ],
    );

    expect(summary.salesCount).toBe(2);
    expect(summary.salesTotal).toBe(180);
    expect(summary.byMethod.cash).toBe(150);
    expect(summary.byMethod.pix).toBe(30);
    expect(summary.expectedCash).toBe(100); // 50 + 150 + 20 - 120
  });
});

describe("linhas de pagamento", () => {
  it("valor em branco = o que falta", () => {
    expect(resolvePaymentRows(100, [{ method: "pix", amount: null }])).toEqual([{ method: "pix", amount: 100 }]);
    expect(
      resolvePaymentRows(100, [
        { method: "credit_card", amount: 70 },
        { method: "cash", amount: null },
      ]),
    ).toEqual([
      { method: "credit_card", amount: 70 },
      { method: "cash", amount: 30 },
    ]);
  });

  it("só a primeira linha em branco recebe o resto", () => {
    expect(
      resolvePaymentRows(50, [
        { method: "pix", amount: null },
        { method: "cash", amount: null },
      ]),
    ).toEqual([
      { method: "pix", amount: 50 },
      { method: "cash", amount: 0 },
    ]);
  });
});

describe("getSessionDifference", () => {
  it("é nula com o caixa aberto", () => {
    expect(getSessionDifference({ expectedCash: null, countedCash: null })).toBeNull();
  });
  it("positiva quando sobra, negativa quando falta", () => {
    expect(getSessionDifference({ expectedCash: 100, countedCash: 102.5 })).toBe(2.5);
    expect(getSessionDifference({ expectedCash: 100.1, countedCash: 100 })).toBe(-0.1);
  });
});

describe("addDaysIso", () => {
  it("soma dias atravessando o mês", () => {
    expect(addDaysIso(new Date(2026, 0, 20), 30)).toBe("2026-02-19");
  });
});
