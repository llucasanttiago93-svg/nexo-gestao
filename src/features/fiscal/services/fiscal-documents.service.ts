import { getCurrentOrganizationId, getTenantScope } from "@/features/organization/services/organization.service";
import { toDateRange } from "@/utils/period";
import {
  deleteFiscalDraft,
  findFiscalDocumentById,
  findFiscalDocumentsByOrder,
  findFiscalDocumentsPage,
  insertFiscalDraft,
  updateFiscalDraft,
} from "@/features/fiscal/repositories/fiscal-documents.repository";
import { invokeFiscalFunction } from "@/features/fiscal/repositories/fiscal-function.repository";
import { previewOrderInvoice } from "@/features/fiscal/services/fiscal-draft.service";
import { getFiscalSettings } from "@/features/fiscal/services/fiscal-issuer.service";
import { syncIssuerWithProvider } from "@/features/fiscal/services/fiscal-settings.service";
import { buildPagination, resolvePageWindow } from "@/utils/pagination";

import type { FiscalDocumentsFilter, IssueFromOrderInput } from "@/features/fiscal/fiscal.inputs";
import type { FiscalDocument, FiscalDocumentsResult } from "@/features/fiscal/fiscal.types";

const EDITABLE = new Set(["draft", "rejected", "error"]);

export async function getFiscalDocuments(filter: FiscalDocumentsFilter): Promise<FiscalDocumentsResult> {
  const window = resolvePageWindow(filter.page, filter.pageSize, 20);
  const range = filter.period ? toDateRange(filter.period) : null;
  const search = filter.search?.trim() ?? "";
  const number = /^\d+$/.test(search) ? Number(search) : undefined;
  const { documents, total } = await findFiscalDocumentsPage(await getCurrentOrganizationId(), window, {
    status: filter.status,
    createdFrom: range?.start,
    createdTo: range?.end,
    number,
    recipient: number === undefined && search ? search : undefined,
  });
  return { documents, ...buildPagination(total, window) };
}

export async function getFiscalDocument(id: string): Promise<FiscalDocument> {
  const document = await findFiscalDocumentById(await getCurrentOrganizationId(), id);
  if (!document) throw new Error("Nota fiscal não encontrada.");
  return document;
}

export async function getOrderFiscalDocuments(orderId: string): Promise<FiscalDocument[]> {
  return findFiscalDocumentsByOrder(await getCurrentOrganizationId(), orderId);
}

/**
 * Cria o rascunho da nota de um pedido. Não cria se faltar algum dado.
 * Se o pedido já tem nota desse tipo (no mesmo ambiente) que não foi cancelada, devolve a existente.
 */
export async function createInvoiceFromOrder(options: IssueFromOrderInput): Promise<FiscalDocument> {
  const preview = await previewOrderInvoice(options);
  if (preview.problems.length) throw new Error(preview.problems[0]);

  const existing = await getOrderFiscalDocuments(options.orderId);
  const active = existing.find(
    (document) =>
      document.model === options.model &&
      document.environment === preview.settings.environment &&
      document.status !== "cancelled",
  );
  if (active) return active;

  return insertFiscalDraft(await getTenantScope(), {
    orderId: options.orderId,
    model: options.model,
    environment: preview.settings.environment,
    series: options.model === "nfe" ? preview.settings.nfeSeries : preview.settings.nfceSeries,
    payload: preview.draft.payload,
    total: preview.draft.total,
    recipientName: preview.draft.recipientName,
    recipientDocument: preview.draft.recipientDocument,
  });
}

/** Monta a nota de novo com os cadastros atuais (depois de corrigir produto, cliente ou empresa). */
export async function rebuildInvoice(document: FiscalDocument): Promise<void> {
  if (!EDITABLE.has(document.status)) throw new Error("Nota já autorizada ou cancelada não pode ser alterada.");
  if (!document.orderId) throw new Error("Esta nota não veio de um pedido.");

  const presence = document.payload.ide && (document.payload.ide as { indPres?: number }).indPres === 1 ? "in_person" : "remote";
  const preview = await previewOrderInvoice({ orderId: document.orderId, model: document.model, presence });
  if (preview.problems.length) throw new Error(preview.problems[0]);

  await updateFiscalDraft(await getCurrentOrganizationId(), document.id, {
    payload: preview.draft.payload,
    total: preview.draft.total,
    recipientName: preview.draft.recipientName,
    recipientDocument: preview.draft.recipientDocument,
  });
}

/** Envia para a SEFAZ (pelo provedor). Na primeira vez, cadastra a empresa no provedor. */
export async function sendInvoice(document: FiscalDocument): Promise<void> {
  if (!EDITABLE.has(document.status)) throw new Error("Esta nota já foi enviada. Use \"Consultar situação\".");

  const settings = await getFiscalSettings();
  if (!settings.providerAccount) throw new Error("Conecte o provedor de nota fiscal antes (Notas fiscais > Configurar).");
  if (!settings.providerSyncedAt) await syncIssuerWithProvider();

  await invokeFiscalFunction("emit", { documentId: document.id });
}

export async function refreshInvoice(id: string): Promise<void> {
  await invokeFiscalFunction("refresh", { documentId: id });
}

export async function cancelInvoice(id: string, reason: string): Promise<void> {
  if (reason.trim().length < 15) throw new Error("Escreva o motivo do cancelamento com pelo menos 15 letras.");
  await invokeFiscalFunction("cancel", { documentId: id, reason: reason.trim() });
}

export async function deleteInvoiceDraft(document: FiscalDocument): Promise<void> {
  if (document.status !== "draft" || document.number !== null) throw new Error("Só dá para apagar rascunho que nunca foi enviado.");
  await deleteFiscalDraft(await getCurrentOrganizationId(), document.id);
}
