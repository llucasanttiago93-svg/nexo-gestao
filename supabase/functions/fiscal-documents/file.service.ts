// PDF e XML da nota, baixados pelo servidor (a chave do provedor nunca vai ao navegador).

import { toRef, type Clients } from "./documents.service.ts";
import { FiscalError, ProviderUnavailableError } from "./errors.ts";
import { findDocument } from "./fiscal.repository.ts";
import { requestFileBase64 } from "./http.ts";
import { loadProvider } from "./providers.ts";

import type { FileKind } from "./provider.types.ts";

const WITH_FILES = new Set(["authorized", "cancelled"]);

export async function downloadDocumentFile(clients: Clients, documentId: string, rawKind: unknown) {
  const kind: FileKind = rawKind === "xml" ? "xml" : "pdf";
  const document = await findDocument(clients.admin, clients.organizationId, documentId);
  if (!WITH_FILES.has(document.status) || !document.provider) throw new FiscalError("O PDF e o XML ficam prontos depois que a nota é autorizada.");

  const provider = await loadProvider(clients.admin, clients.organizationId, document.provider);
  const link = kind === "pdf" ? document.pdf_url : document.xml_url;
  const fetchFile = async () => (await provider.download(toRef(document), kind)) ?? (link ? requestFileBase64({ url: link }) : null);

  const file = await fetchFile().catch((error) => {
    if (error instanceof ProviderUnavailableError) throw new FiscalError("O provedor de nota fiscal não respondeu. Tente de novo em alguns minutos.", 503);
    throw error;
  });
  if (!file) throw new FiscalError("O provedor ainda não liberou este arquivo. Clique em \"Consultar situação\" e tente de novo.");

  const name = `${document.model === "nfe" ? "NF-e" : "NFC-e"}-${document.number ?? document.id.slice(0, 8)}.${kind}`;
  return { ...file, fileName: name };
}
