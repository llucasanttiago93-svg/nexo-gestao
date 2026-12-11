// Cupom fiscal (NFC-e) no caixa. Funções puras.

import type { FiscalDocument, FiscalSettings } from "@/features/fiscal/fiscal.types";

/** Precisa do provedor conectado e do CSC (código da SEFAZ para o QR Code do cupom). */
export function canIssueReceipt(settings: Pick<FiscalSettings, "providerAccount" | "nfceCscId">): boolean {
  return Boolean(settings.providerAccount && settings.nfceCscId);
}

/** Frase curta para o caixa depois de pedir o cupom. */
export function describeReceiptResult(document: Pick<FiscalDocument, "status" | "statusReason">): string {
  switch (document.status) {
    case "authorized":
      return "Cupom fiscal autorizado.";
    case "processing":
      return "A SEFAZ ainda está analisando o cupom. Confira daqui a pouco em Notas fiscais.";
    case "rejected":
    case "denied":
      return `A SEFAZ recusou o cupom: ${document.statusReason ?? "motivo não informado"}.`;
    default:
      return document.statusReason ?? "Não foi possível emitir o cupom agora.";
  }
}
