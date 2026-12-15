import { describe, expect, it } from "vitest";

import { buildAddressLabelHtml, buildTrackingMessage, formatZipCode } from "@/features/shipping/shipping.label.format";

const party = {
  name: "Maria <Silva>", street: "Rua A", number: "", complement: null, district: "Centro",
  city: "Campinas", state: "sp", zipCode: "13010000", phone: "(19) 99999-0000",
};

describe("etiqueta de endereço", () => {
  it("formata o CEP", () => {
    expect(formatZipCode("13010000")).toBe("13010-000");
    expect(formatZipCode("123")).toBe("123");
    expect(formatZipCode(null)).toBe("");
  });

  it("monta 10x15 com destinatário, remetente, código de barras e texto escapado", () => {
    const html = buildAddressLabelHtml({ orderNumber: 7, sender: { ...party, name: "Loja" }, recipient: party, carrierText: "Jadlog", trackingCode: "JD123", weightKg: 0.5 });
    expect(html).toContain("size: 100mm 150mm");
    expect(html).toContain("Maria &lt;Silva&gt;");
    expect(html).toContain("Rua A, S/N");
    expect(html).toContain("Campinas/SP");
    expect(html).toContain("CEP 13010-000");
    expect(html).toContain("Pedido #7");
    expect(html).toContain("JD123");
    expect(html).toContain("<svg");
  });
});

describe("mensagem de rastreio", () => {
  it("leva o número do pedido, o código e o link", () => {
    const text = buildTrackingMessage({ orderNumber: 10, companyName: "Liveno", carrier: "Correios", trackingCode: "AB123456789BR", url: "https://x" });
    expect(text).toContain("Aqui é da Liveno.");
    expect(text).toContain("Seu pedido #10 já foi enviado.");
    expect(text).toContain("Transportadora: Correios");
    expect(text).toContain("AB123456789BR");
    expect(text).toContain("https://x");
  });

  it("sem código, só avisa que saiu", () => {
    expect(buildTrackingMessage({ orderNumber: 1, companyName: "", carrier: "Entrega própria", trackingCode: null, url: null })).not.toContain("Código");
  });
});
