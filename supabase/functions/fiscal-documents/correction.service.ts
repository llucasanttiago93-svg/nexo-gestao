// Carta de correção (CC-e): corrige erro que não muda valor, imposto, cliente nem data.

import { isCorrectionAccepted, nextCorrectionSequence, normalizeCorrection } from "./correction.rules.ts";
import { findLastSequence, insertCorrection } from "./correction.repository.ts";
import { toRef, type Clients } from "./documents.service.ts";
import { FiscalError, ProviderUnavailableError, ProviderValidationError } from "./errors.ts";
import { findDocument } from "./fiscal.repository.ts";
import { loadProvider } from "./providers.ts";
import { formatBrasiliaDate } from "./send.rules.ts";

import type { CorrectionResult } from "./provider.types.ts";

function rejected(reason: string): CorrectionResult {
  return { accepted: false, code: null, reason, protocol: null };
}

export async function correctDocument(clients: Clients, documentId: string, rawText: string) {
  const correction = normalizeCorrection(rawText ?? "");
  if (!correction) throw new FiscalError("Escreva a correção com pelo menos 15 letras.");

  const document = await findDocument(clients.admin, clients.organizationId, documentId);
  if (document.model !== "nfe") throw new FiscalError("Carta de correção só existe para NF-e. Cupom (NFC-e) não pode ser corrigido.");
  if (document.status !== "authorized" || !document.provider) throw new FiscalError("Só dá para corrigir nota autorizada.");

  const sequence = nextCorrectionSequence(await findLastSequence(clients.admin, document.id));
  if (sequence === null) throw new FiscalError("Esta nota já tem 20 cartas de correção, o máximo que a SEFAZ aceita.");

  const provider = await loadProvider(clients.admin, clients.organizationId, document.provider);
  const result = await provider
    .correct(toRef(document), { text: correction, sequence, eventDate: formatBrasiliaDate(new Date()) })
    .catch((error) => {
      if (error instanceof ProviderValidationError) return rejected(error.message);
      if (error instanceof ProviderUnavailableError) throw new FiscalError("O provedor de nota fiscal não respondeu. Tente de novo em alguns minutos.", 503);
      throw error;
    });

  if (!result.accepted && !isCorrectionAccepted(result.code)) {
    throw new FiscalError(`A SEFAZ não aceitou a carta de correção: ${result.reason ?? "motivo não informado"}.`);
  }

  await insertCorrection(clients.admin, {
    organizationId: clients.organizationId,
    documentId: document.id,
    userId: clients.userId ?? null,
    sequence: result.sequence ?? sequence,
    correction,
    protocol: result.protocol,
    statusCode: result.code,
  });

  return { sequence: result.sequence ?? sequence, protocol: result.protocol };
}
