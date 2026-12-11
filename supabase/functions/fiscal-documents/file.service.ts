// PDF e XML da nota, baixados pelo servidor (a chave do provedor nunca vai ao navegador).

import { toRef, type Clients } from "./documents.service.ts";
import { FiscalError, ProviderUnavailableError } from "./errors.ts";
import { findDocument } from "./fiscal.repository.ts";
import { loadProvider } from "./providers.ts";

import type { FileKind } from "./provider.types.ts";

const WITH_FILES = new Set(["authorized", "cancelled"]);

export async function downloadDocumentFile(clients: Clients, documentId: string, rawKind: unknown) {
  const kind: FileKind = rawKind === "xml" ? "xml" : "pdf";
  const document = await findDocument(clients.admin, clients.organizationId, documentId);
  if (!WITH_FILES.has(document.status) || !document.provider) throw new FiscalError("O PDF e o XML ficam prontos depois que a nota é autorizada.");

  const provider = await loadProvider(clients.admin, clients.organizationId, document.provider);
  const file = await provider.download(toRef(document), kind).catch((error) => {
    if (error instanceof ProviderUnavailableError) throw new FiscalError("O provedor de nota fiscal não respondeu. Tente de novo em alguns minutos.", 503);
    throw error;
  });
  if (!file) throw new FiscalError("Use o link de download da nota.");

  const name = `${document.model === "nfe" ? "NF-e" : "NFC-e"}-${document.number ?? document.id.slice(0, 8)}.${kind}`;
  return { ...file, fileName: name };
}
