import { describe, expect, it } from "vitest";

import { buildReceiptHtml } from "@/features/pos/pos.receipt.format";

describe("recibo do PDV", () => {
  const html = buildReceiptHtml({
    companyName: "Loja <Teste>",
    companyDocument: null,
    orderNumber: 42,
    date: new Date("2026-12-14T15:00:00Z"),
    customerName: null,
    items: [{ productName: "Shampoo & Cia", quantity: 2, unitPrice: 10, totalPrice: 20 }],
    subtotal: 20,
    discount: 2,
    total: 18,
    payments: [{ method: "cash", amount: 18 }],
    change: 2,
  });

  it("protege nomes com caracteres especiais", () => {
    expect(html).toContain("Loja &lt;Teste&gt;");
    expect(html).toContain("Shampoo &amp; Cia");
  });

  it("mostra desconto, forma de pagamento, troco e o aviso de que não é nota", () => {
    expect(html).toContain("Desconto");
    expect(html).toContain("Dinheiro");
    expect(html).toContain("Troco");
    expect(html).toContain("Não é documento fiscal.");
  });
});
