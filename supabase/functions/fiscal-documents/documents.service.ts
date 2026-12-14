// Envio, consulta e cancelamento de notas.

import type { SupabaseClient } from "@supabase/supabase-js";

import { WAITING_REASON, isFinal, resultToValues } from "./document.update.rules.ts";
import { FiscalError, ProviderUnavailableError, ProviderValidationError } from "./errors.ts";
import { advanceNextNumber, claimForSending, findDocument, findSettings, updateDocument, type DocumentRow } from "./fiscal.repository.ts";
import { getIntermediaryProblem } from "./intermediary.rules.ts";
import { loadProvider } from "./providers.ts";
import { buildRandomCode, formatBrasiliaDate, normalizeCancelReason, prepareForSend } from "./send.rules.ts";

import type { DocumentRef, FiscalProvider } from "./provider.types.ts";
import type { ProviderResult } from "./send.rules.ts";

export interface Clients {
  user: SupabaseClient;
  admin: SupabaseClient;
  organizationId: string;
  /** Quem pediu (para o histórico). */
  userId?: string;
}

const SENDABLE = new Set(["draft", "rejected", "error"]);

export function toRef(document: DocumentRow): DocumentRef {
  const ide = (document.payload.ide ?? {}) as Record<string, unknown>;
  return {
    documentId: document.id,
    model: document.model,
    environment: document.environment,
    stateCode: Number(ide.cUF),
    accessKey: document.access_key,
    protocol: document.protocol,
    providerId: document.provider_id,
    issuerDocument: String(((document.payload.emit ?? {}) as Record<string, unknown>).CNPJ ?? ""),
  };
}

/** Grava a resposta do provedor e mantém o contador do Nexo à frente do número usado. */
async function saveResult(clients: Clients, document: DocumentRow, result: ProviderResult, values = resultToValues(result, document)) {
  await updateDocument(clients.admin, document.id, values);
  if (result.number !== null && result.number > 0) {
    await advanceNextNumber(clients.admin, clients.organizationId, { model: document.model, environment: document.environment, number: result.number });
  }
}

async function reserveNumber(user: SupabaseClient, documentId: string): Promise<number> {
  const { data, error } = await user.rpc("reserve_fiscal_number", { p_document_id: documentId });
  if (error) {
    if (error.code === "P0001") throw new FiscalError(error.message);
    console.error("Erro ao separar o número da nota", error);
    throw new FiscalError("Não foi possível separar o número da nota. O responsável pelo sistema foi avisado.", 500);
  }
  return data as number;
}

/** Nota reenviada: antes de tudo, confere se a anterior já não foi autorizada. */
async function findPreviousResult(provider: FiscalProvider, document: DocumentRow) {
  if (document.number === null && !document.provider_id) return null;
  const previous = await provider.query(toRef(document)).catch(() => null);
  return previous && isFinal(previous) ? previous : null;
}

async function startSending(clients: Clients, document: DocumentRow, provider: FiscalProvider): Promise<number | null> {
  if (!provider.numbersOwnedByProvider) return reserveNumber(clients.user, document.id);
  if (!(await claimForSending(clients.admin, document.id))) throw new FiscalError("Esta nota já foi enviada.");
  return null;
}

async function send(clients: Clients, document: DocumentRow, provider: FiscalProvider) {
  const number = await startSending(clients, document, provider);
  const payload =
    number === null
      ? document.payload
      : prepareForSend(document.payload, {
          model: document.model,
          environment: document.environment,
          series: document.series,
          number,
          issuedAt: new Date(),
          randomCode: buildRandomCode(number),
        });

  try {
    const result = await provider.emit({ documentId: document.id, model: document.model, environment: document.environment, payload });
    await saveResult(clients, document, result);
  } catch (error) {
    await recordSendFailure(clients.admin, document.id, error);
  }
}

async function recordSendFailure(admin: SupabaseClient, documentId: string, error: unknown) {
  if (error instanceof ProviderValidationError) {
    await updateDocument(admin, documentId, { status: "rejected", status_code: null, status_reason: error.message });
    return;
  }
  if (error instanceof ProviderUnavailableError) {
    console.error("Provedor sem resposta", error.message);
    await updateDocument(admin, documentId, { status: "processing", status_reason: WAITING_REASON });
    return;
  }

  const reason = error instanceof FiscalError ? error.message : "Algo deu errado no envio. O responsável pelo sistema foi avisado.";
  if (!(error instanceof FiscalError)) console.error("Erro no envio da nota", error);
  await updateDocument(admin, documentId, { status: "error", status_reason: reason });
  throw error instanceof FiscalError ? error : new FiscalError(reason, 500);
}

export async function emitDocument(clients: Clients, documentId: string) {
  const document = await findDocument(clients.admin, clients.organizationId, documentId);
  if (!SENDABLE.has(document.status)) throw new FiscalError("Esta nota já foi enviada. Use \"Consultar situação\".");

  const settings = await findSettings(clients.admin, clients.organizationId);
  const providerName = document.provider ?? settings.provider;
  const intermediaryProblem = getIntermediaryProblem(providerName, document.payload);
  if (intermediaryProblem) throw new FiscalError(intermediaryProblem);
  const provider = await loadProvider(clients.admin, clients.organizationId, providerName);

  if (document.provider !== providerName) {
    await updateDocument(clients.admin, document.id, { provider: providerName });
  }

  const previous = await findPreviousResult(provider, document);
  if (previous) {
    await saveResult(clients, document, previous);
  } else {
    await send(clients, document, provider);
  }

  return findDocument(clients.admin, clients.organizationId, documentId);
}

export async function refreshDocument(clients: Clients, documentId: string) {
  const document = await findDocument(clients.admin, clients.organizationId, documentId);
  if (!document.provider) throw new FiscalError("Esta nota ainda não foi enviada.");

  const provider = await loadProvider(clients.admin, clients.organizationId, document.provider);
  const result = await provider.query(toRef(document)).catch((error) => {
    if (error instanceof ProviderUnavailableError) throw new FiscalError("O provedor de nota fiscal não respondeu. Tente de novo em alguns minutos.", 503);
    throw error;
  });

  const keepStatus = document.status === "cancelled" || (document.status === "rejected" && result.status === "not_found");
  const values = resultToValues(result, document);
  await saveResult(clients, document, result, keepStatus ? { pdf_url: values.pdf_url, xml_url: values.xml_url } : values);

  return findDocument(clients.admin, clients.organizationId, documentId);
}

export async function cancelDocument(clients: Clients, documentId: string, rawReason: string) {
  const reason = normalizeCancelReason(rawReason ?? "");
  if (!reason) throw new FiscalError("Escreva o motivo do cancelamento com pelo menos 15 letras.");

  const document = await findDocument(clients.admin, clients.organizationId, documentId);
  if (document.status !== "authorized" || !document.provider) throw new FiscalError("Só dá para cancelar nota autorizada.");

  const provider = await loadProvider(clients.admin, clients.organizationId, document.provider);
  const result = await provider.cancel(toRef(document), reason, formatBrasiliaDate(new Date())).catch((error) => {
    if (error instanceof ProviderValidationError) return { accepted: false, code: null, reason: error.message, protocol: null };
    if (error instanceof ProviderUnavailableError) throw new FiscalError("O provedor de nota fiscal não respondeu. Tente de novo em alguns minutos.", 503);
    throw error;
  });

  if (!result.accepted) {
    throw new FiscalError(`A SEFAZ não aceitou o cancelamento: ${result.reason ?? "motivo não informado"}.`);
  }

  await updateDocument(clients.admin, document.id, {
    status: "cancelled",
    cancelled_at: new Date().toISOString(),
    cancel_reason: reason,
    status_code: result.code,
    status_reason: result.reason,
  });

  return findDocument(clients.admin, clients.organizationId, documentId);
}
