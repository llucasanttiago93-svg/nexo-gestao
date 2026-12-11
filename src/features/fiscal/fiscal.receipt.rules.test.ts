import { describe, expect, it } from "vitest";

import { canIssueReceipt, describeReceiptResult } from "@/features/fiscal/fiscal.receipt.rules";

describe("cupom fiscal no caixa", () => {
  it("precisa do provedor e do CSC", () => {
    expect(canIssueReceipt({ providerAccount: null, nfceCscId: "1" })).toBe(false);
    expect(canIssueReceipt({ providerAccount: "Chave terminada em 1234", nfceCscId: "" })).toBe(false);
    expect(canIssueReceipt({ providerAccount: "Chave terminada em 1234", nfceCscId: "1" })).toBe(true);
  });

  it("explica o resultado em palavras simples", () => {
    expect(describeReceiptResult({ status: "authorized", statusReason: null })).toBe("Cupom fiscal autorizado.");
    expect(describeReceiptResult({ status: "rejected", statusReason: "CPF inválido" })).toContain("CPF inválido");
    expect(describeReceiptResult({ status: "processing", statusReason: null })).toContain("analisando");
  });
});
