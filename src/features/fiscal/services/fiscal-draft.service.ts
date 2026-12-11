// Monta a nota a partir de um pedido (sem gravar): usado na prévia e na criação.

import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { buildFiscalDraft } from "@/features/fiscal/fiscal.payload.rules";
import { getDraftProblems, getDraftWarnings } from "@/features/fiscal/fiscal.validation.rules";
import { findOrderForInvoice } from "@/features/fiscal/repositories/fiscal-sources.repository";
import { getIssuer } from "@/features/fiscal/services/fiscal-issuer.service";

import type { FiscalDraftInput, OrderInvoicePreview } from "@/features/fiscal/fiscal.draft.types";
import type { IssueFromOrderInput } from "@/features/fiscal/fiscal.inputs";

export async function previewOrderInvoice(options: IssueFromOrderInput): Promise<OrderInvoicePreview> {
  const [{ settings, issuer }, order] = await Promise.all([
    getIssuer(),
    findOrderForInvoice(await getCurrentOrganizationId(), options.orderId),
  ]);

  if (!order) throw new Error("Pedido não encontrado.");

  const input: FiscalDraftInput = {
    model: options.model,
    issuer,
    recipient: order.recipient,
    items: order.items,
    discount: order.discount,
    shipping: options.model === "nfce" ? 0 : order.shipping,
    paymentMethod: order.paymentMethod,
    presence: options.model === "nfce" ? "in_person" : options.presence,
    intermediary: null,
  };

  const problems = [...getDraftProblems(input)];
  if (options.model === "nfce" && order.shipping > 0) {
    problems.push("Cupom (NFC-e) não tem frete. Para venda com entrega, emita NF-e.");
  }
  if (!settings.id) problems.unshift("Configure a nota fiscal antes de emitir (Notas fiscais > Configurar).");

  return {
    orderNumber: order.orderNumber,
    settings,
    input,
    draft: buildFiscalDraft(input),
    problems,
    warnings: getDraftWarnings(input),
  };
}
