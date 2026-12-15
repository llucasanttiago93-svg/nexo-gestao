import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";

import {
  FISCAL_DOCUMENT_LIST_SELECT,
  FISCAL_DOCUMENT_SELECT,
  mapFiscalDocument,
  type FiscalDocumentRow,
} from "@/features/fiscal/repositories/fiscal-document.mapper";

import type { FiscalDocumentsQuery } from "@/features/fiscal/fiscal.inputs";
import type { FiscalDocument, FiscalEnvironment, FiscalModel, InfNFe } from "@/features/fiscal/fiscal.types";
import type { TenantScope } from "@/features/organization/organization.types";
import type { PageWindow } from "@/utils/pagination";

export interface NewDraftRow {
  orderId: string | null;
  model: FiscalModel;
  environment: FiscalEnvironment;
  series: number;
  payload: InfNFe;
  total: number;
  recipientName: string | null;
  recipientDocument: string | null;
}

const toDocuments = (data: unknown) => ((data ?? []) as FiscalDocumentRow[]).map(mapFiscalDocument);

export async function findFiscalDocumentsPage(
  organizationId: string,
  window: PageWindow,
  filter: FiscalDocumentsQuery,
): Promise<{ documents: FiscalDocument[]; total: number }> {
  let query = supabase
    .from("fiscal_documents")
    .select(FISCAL_DOCUMENT_LIST_SELECT, { count: "exact" })
    .eq("organization_id", organizationId);

  if (filter.status && filter.status !== "all") query = query.eq("status", filter.status);
  if (filter.createdFrom) query = query.gte("created_at", filter.createdFrom);
  if (filter.createdTo) query = query.lt("created_at", filter.createdTo);
  if (filter.number) query = query.eq("number", filter.number);
  if (filter.recipient) query = query.ilike("recipient_name", `%${filter.recipient.replace(/[%_,()]/g, " ")}%`);

  const { data, error, count } = await query.order("created_at", { ascending: false }).range(window.from, window.to);

  throwIfError(error, "Não foi possível carregar as notas fiscais");
  return { documents: toDocuments(data), total: count ?? 0 };
}

const countQuery = (organizationId: string) =>
  supabase.from("fiscal_documents").select("id", { count: "exact", head: true }).eq("organization_id", organizationId);

function readCount(result: { count: number | null; error: unknown }): number {
  throwIfError(result.error as Parameters<typeof throwIfError>[0], "Não foi possível conferir as notas fiscais");
  return result.count ?? 0;
}

/** Quantas notas precisam de atenção (recusadas, com erro, ou enviando há tempo demais). */
export async function countFiscalDocumentsNeedingAttention(organizationId: string, stuckBefore: string) {
  const [rejected, error, stuck] = await Promise.all([
    countQuery(organizationId).in("status", ["rejected", "denied"]),
    countQuery(organizationId).eq("status", "error"),
    countQuery(organizationId).eq("status", "processing").lt("updated_at", stuckBefore),
  ]);
  return { rejected: readCount(rejected), error: readCount(error), stuck: readCount(stuck) };
}

/** Notas de verdade autorizadas ou canceladas emitidas no período (fechamento do mês). */
export async function findIssuedFiscalDocuments(organizationId: string, range: { from: string; to: string }): Promise<FiscalDocument[]> {
  const { data, error } = await supabase
    .from("fiscal_documents")
    .select(FISCAL_DOCUMENT_LIST_SELECT)
    .eq("organization_id", organizationId)
    .eq("environment", "production")
    .in("status", ["authorized", "cancelled"])
    .gte("issued_at", range.from)
    .lt("issued_at", range.to)
    .order("issued_at", { ascending: true })
    .limit(5000);

  throwIfError(error, "Não foi possível carregar as notas do mês");
  return toDocuments(data);
}

export async function findFiscalDocumentById(organizationId: string, id: string): Promise<FiscalDocument | null> {
  const { data, error } = await supabase
    .from("fiscal_documents")
    .select(FISCAL_DOCUMENT_SELECT)
    .eq("organization_id", organizationId)
    .eq("id", id)
    .maybeSingle();

  throwIfError(error, "Não foi possível carregar a nota fiscal");
  return data ? mapFiscalDocument(data as unknown as FiscalDocumentRow) : null;
}

export async function findFiscalDocumentsByOrder(organizationId: string, orderId: string): Promise<FiscalDocument[]> {
  const { data, error } = await supabase
    .from("fiscal_documents")
    .select(FISCAL_DOCUMENT_LIST_SELECT)
    .eq("organization_id", organizationId)
    .eq("order_id", orderId)
    .order("created_at", { ascending: false });

  throwIfError(error, "Não foi possível carregar as notas do pedido");
  return toDocuments(data);
}

export async function insertFiscalDraft(scope: TenantScope, draft: NewDraftRow): Promise<FiscalDocument> {
  const { data, error } = await supabase
    .from("fiscal_documents")
    .insert({
      organization_id: scope.organizationId,
      user_id: scope.userId,
      order_id: draft.orderId,
      model: draft.model,
      environment: draft.environment,
      series: draft.series,
      payload: draft.payload,
      total: draft.total,
      recipient_name: draft.recipientName,
      recipient_document: draft.recipientDocument,
      status: "draft",
    })
    .select(FISCAL_DOCUMENT_SELECT)
    .single();

  throwIfError(error, "Não foi possível criar a nota fiscal");
  return mapFiscalDocument(data as unknown as FiscalDocumentRow);
}

/** Troca o conteúdo de uma nota ainda não autorizada (rascunho, recusada ou não enviada). */
export async function updateFiscalDraft(organizationId: string, id: string, draft: Omit<NewDraftRow, "orderId" | "model" | "environment" | "series">) {
  const { error } = await supabase
    .from("fiscal_documents")
    .update({
      payload: draft.payload,
      total: draft.total,
      recipient_name: draft.recipientName,
      recipient_document: draft.recipientDocument,
      updated_at: new Date().toISOString(),
    })
    .eq("organization_id", organizationId)
    .eq("id", id);

  throwIfError(error, "Não foi possível atualizar a nota fiscal");
}

export async function deleteFiscalDraft(organizationId: string, id: string): Promise<void> {
  const { error } = await supabase.from("fiscal_documents").delete().eq("organization_id", organizationId).eq("id", id);
  throwIfError(error, "Não foi possível apagar o rascunho");
}

/** XML original de uma nota importada do Bling (fica guardado no banco). */
export async function findImportedXml(organizationId: string, documentId: string): Promise<string | null> {
  const { data, error } = await supabase
    .from("fiscal_documents")
    .select("xml_content")
    .eq("organization_id", organizationId)
    .eq("id", documentId)
    .maybeSingle();
  if (error) throw new Error("Não foi possível baixar o XML da nota.");
  return (data as { xml_content: string | null } | null)?.xml_content ?? null;
}
