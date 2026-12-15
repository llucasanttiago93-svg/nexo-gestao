// Monta a nota a partir de um pedido (sem gravar): usado na prévia e na criação.

import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { buildFiscalDraft } from "@/features/fiscal/fiscal.payload.rules";
import { toIntermediary } from "@/features/fiscal/fiscal.marketplace.rules";
import { getDraftProblems, getDraftWarnings } from "@/features/fiscal/fiscal.validation.rules";
import { findOrderForInvoice } from "@/features/fiscal/repositories/fiscal-sources.repository";
import { getIssuer } from "@/features/fiscal/services/fiscal-issuer.service";
import { completeRecipientCity } from "@/features/fiscal/services/fiscal-recipient.service";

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
    recipient: await completeRecipientCity(order.recipient),
    items: order.items,
    discount: order.discount,
    shipping: options.model === "nfce" ? 0 : order.shipping,
    paymentMethod: order.paymentMethod,
    payments: order.payments,
    presence: options.model === "nfce" ? "in_person" : options.presence,
    intermediary: options.model === "nfe" && options.presence === "marketplace" ? toIntermediary(settings.marketplaces, options.marketplaceId) : null,
  };

  const problems = [...getDraftProblems(input)];
  if (options.model === "nfce" && order.shipping > 0) {
    problems.push("Cupom (NFC-e) não tem frete. Para venda com entrega, emita NF-e.");
  }
  const warnings = getDraftWarnings(input);
  if (input.intermediary && settings.provider === "dotcompany") {
    warnings.push(
      "A Dotcompany ainda não manda o marketplace na nota. Se o seu estado ou o marketplace exigir, emita esta nota pela Dados Jah (reserva).",
    );
  }
  if (!settings.id) problems.unshift("Configure a nota fiscal antes de emitir (Notas fiscais > Configurar).");

  return {
    orderNumber: order.orderNumber,
    settings,
    input,
    draft: buildFiscalDraft(input),
    problems,
    warnings,
  };
}
