import { createInvoiceFromOrder, getFiscalDocument, sendInvoice } from "@/features/fiscal/services/fiscal-documents.service";
import { getFiscalSettings } from "@/features/fiscal/services/fiscal-issuer.service";
import { canIssueReceipt } from "@/features/fiscal/fiscal.receipt.rules";

import type { FiscalDocument } from "@/features/fiscal/fiscal.types";

const SENDABLE = new Set(["draft", "rejected", "error"]);

/** O caixa já pode emitir cupom fiscal? (provedor conectado e CSC cadastrado) */
export async function getReceiptReadiness(): Promise<boolean> {
  return canIssueReceipt(await getFiscalSettings());
}

/** Cupom fiscal (NFC-e) da venda do balcão: cria e já envia para a SEFAZ. */
export async function issueReceiptForOrder(orderId: string): Promise<FiscalDocument> {
  const document = await createInvoiceFromOrder({ orderId, model: "nfce", presence: "in_person" });
  if (SENDABLE.has(document.status)) await sendInvoice(document);
  return getFiscalDocument(document.id);
}
