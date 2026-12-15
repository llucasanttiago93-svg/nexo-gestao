import { describe, expect, it } from "vitest";

import {
  canMarkShipped,
  chooseLabelDocument,
  getManualShipmentProblem,
  getPackageProblem,
  getPreferencesProblem,
  getTrackingUrl,
  normalizeTrackingCode,
  suggestPackage,
} from "@/features/shipping/shipping.rules";

const box = { weightKg: 0.3, widthCm: 15, heightCm: 10, lengthCm: 20 };
const manual = { orderId: "1", carrier: "correios" as const, serviceName: "", trackingCode: "ab 123456789 br", freightCost: null };

describe("rastreio", () => {
  it("limpa o código e monta o link dos Correios", () => {
    expect(normalizeTrackingCode(" ab 123456789 br ")).toBe("AB123456789BR");
    expect(getTrackingUrl("correios", "AB123456789BR")).toContain("objetos=AB123456789BR");
    expect(getTrackingUrl("jadlog", "123")).toBeNull();
    expect(getTrackingUrl("correios", null)).toBeNull();
  });

  it("confere o código digitado", () => {
    expect(getManualShipmentProblem(manual)).toBeNull();
    expect(getManualShipmentProblem({ ...manual, trackingCode: "123" })).toContain("13 caracteres");
    expect(getManualShipmentProblem({ ...manual, carrier: "jadlog", trackingCode: "" })).toContain("Informe");
    expect(getManualShipmentProblem({ ...manual, carrier: "own", trackingCode: "" })).toBeNull();
    expect(getManualShipmentProblem({ ...manual, freightCost: -1 })).toContain("negativo");
  });
});

describe("caixa do envio", () => {
  it("recusa o que passa dos limites dos Correios", () => {
    expect(getPackageProblem(box)).toBeNull();
    expect(getPackageProblem({ ...box, weightKg: 0 })).toContain("peso");
    expect(getPackageProblem({ ...box, weightKg: 30.5 })).toContain("30 kg");
    expect(getPackageProblem({ ...box, lengthCm: 120 })).toContain("100 cm");
    expect(getPackageProblem({ ...box, widthCm: 80, heightCm: 50, lengthCm: 80 })).toContain("200 cm");
  });

  it("sugere a caixa pelos produtos: pesos somados e itens empilhados", () => {
    const items = [
      { quantity: 2, weightKg: 0.2, widthCm: 10, heightCm: 3, lengthCm: 18 },
      { quantity: 1, weightKg: 0.15, widthCm: 12, heightCm: 4, lengthCm: 16 },
    ];
    expect(suggestPackage(items, box)).toEqual({ weightKg: 0.55, widthCm: 12, heightCm: 10, lengthCm: 18 });
  });

  it("usa a caixa padrão no que o cadastro não tem", () => {
    const noSize = [{ quantity: 1, weightKg: 0.8, widthCm: 0, heightCm: 0, lengthCm: 0 }];
    expect(suggestPackage(noSize, box)).toEqual({ ...box, weightKg: 0.8 });
    expect(suggestPackage([], box)).toEqual(box);
  });
});

describe("documento que vai com a etiqueta", () => {
  const nfe = { model: "nfe", status: "authorized", environment: "production", accessKey: "3".repeat(44), number: 1049 };

  it("usa a NF-e autorizada de produção", () => {
    expect(chooseLabelDocument([nfe], "simples")).toEqual({ kind: "invoice", number: 1049 });
  });

  it("ignora nota de teste, cancelada ou cupom (NFC-e)", () => {
    const others = [
      { ...nfe, environment: "homologation" },
      { ...nfe, status: "cancelled" },
      { ...nfe, model: "nfce" },
    ];
    expect(chooseLabelDocument(others, "mei")).toEqual({ kind: "declaration", needsInvoice: false });
  });

  it("sem nota, avisa quando a empresa é obrigada a emitir (não é MEI)", () => {
    expect(chooseLabelDocument([], "simples")).toEqual({ kind: "declaration", needsInvoice: true });
    expect(chooseLabelDocument([], "mei").kind).toBe("declaration");
    expect(chooseLabelDocument([], null)).toEqual({ kind: "declaration", needsInvoice: false });
  });
});

describe("configuração e situação", () => {
  it("confere serviços e caixa padrão", () => {
    const services = [{ code: "03298", name: "PAC" }];
    expect(getPreferencesProblem({ services, defaultPackage: box })).toBeNull();
    expect(getPreferencesProblem({ services: [], defaultPackage: box })).toContain("pelo menos um");
    expect(getPreferencesProblem({ services: [{ code: "3298", name: "PAC" }], defaultPackage: box })).toContain("5 números");
  });

  it("só marca como enviado o pedido que ainda não saiu", () => {
    expect(canMarkShipped("pending")).toBe(true);
    expect(canMarkShipped("shipped")).toBe(false);
    expect(canMarkShipped("cancelled")).toBe(false);
  });
});
