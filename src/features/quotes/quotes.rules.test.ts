import { describe, expect, it } from "vitest";

import { buildQuoteMessage, canConvertQuote, getDefaultValidUntil, getQuoteDisplayStatus, getQuoteProblem } from "@/features/quotes/quotes.rules";

const today = new Date("2026-12-11T12:00:00Z");
const input = { customerId: "c1", items: [{ productId: "p1", quantity: 1 }], discount: 0, shipping: 0, paymentMethod: null, notes: "", validUntil: null };

describe("orçamentos", () => {
  it("sugere validade de 7 dias", () => {
    expect(getDefaultValidUntil(today)).toBe("2026-12-18");
  });

  it("marca como vencido só o que ainda estava pendente", () => {
    expect(getQuoteDisplayStatus({ status: "open", validUntil: "2026-12-10" }, today)).toBe("expired");
    expect(getQuoteDisplayStatus({ status: "open", validUntil: "2026-12-11" }, today)).toBe("open");
    expect(getQuoteDisplayStatus({ status: "converted", validUntil: "2026-12-01" }, today)).toBe("converted");
    expect(getQuoteDisplayStatus({ status: "approved", validUntil: null }, today)).toBe("approved");
  });

  it("só vira pedido se estiver aberto ou aprovado", () => {
    expect(canConvertQuote({ status: "open" })).toBe(true);
    expect(canConvertQuote({ status: "rejected" })).toBe(false);
    expect(canConvertQuote({ status: "converted" })).toBe(false);
  });

  it("confere os dados antes de salvar", () => {
    expect(getQuoteProblem({ ...input, customerId: "" }, 100, today)).toMatch(/cliente/);
    expect(getQuoteProblem({ ...input, items: [] }, 100, today)).toMatch(/produto/);
    expect(getQuoteProblem({ ...input, discount: 150 }, 100, today)).toMatch(/desconto/);
    expect(getQuoteProblem({ ...input, validUntil: "2026-12-01" }, 100, today)).toMatch(/validade/);
    expect(getQuoteProblem(input, 100, today)).toBeNull();
  });

  it("monta a mensagem para o WhatsApp", () => {
    const message = buildQuoteMessage(
      { number: 3, total: 150, validUntil: "2026-12-18", customerName: "Maria" },
      [{ productName: "Caneca", quantity: 2 }],
      { currency: (value) => `R$ ${value}`, date: () => "18/12/2026" },
    );
    expect(message).toBe("Olá, Maria! Segue o orçamento #3:\n• 2x Caneca\nTotal: R$ 150.\nVálido até 18/12/2026.");
  });
});
