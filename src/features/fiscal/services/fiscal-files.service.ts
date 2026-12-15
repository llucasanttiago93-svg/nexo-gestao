import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { findImportedXml } from "@/features/fiscal/repositories/fiscal-documents.repository";
import { invokeFiscalFunction } from "@/features/fiscal/repositories/fiscal-function.repository";
import { base64ToBlob } from "@/utils/files";

export type InvoiceFileKind = "pdf" | "xml";

interface FileResponse {
  base64: string;
  contentType: string;
  fileName: string;
}

interface InvoiceFileSource {
  id: string;
  imported?: boolean;
  accessKey?: string | null;
}

/** XML guardado da nota importada do Bling. */
async function getImportedXml(document: InvoiceFileSource): Promise<{ blob: Blob; fileName: string }> {
  const xml = await findImportedXml(await getCurrentOrganizationId(), document.id);
  if (!xml) throw new Error("O XML desta nota não veio no backup do Bling.");
  return { blob: new Blob([xml], { type: "application/xml" }), fileName: `${document.accessKey ?? document.id}-nfe.xml` };
}

/** PDF (DANFE) ou XML da nota: buscado no provedor, ou o XML guardado das notas importadas do Bling. */
export async function getInvoiceFile(document: InvoiceFileSource, kind: InvoiceFileKind): Promise<{ blob: Blob; fileName: string }> {
  if (document.imported) {
    if (kind === "pdf") throw new Error("O PDF (DANFE) das notas antigas fica no Bling. Aqui dá para baixar o XML.");
    return getImportedXml(document);
  }
  const file = await invokeFiscalFunction<FileResponse>("file", { documentId: document.id, kind });
  return { blob: base64ToBlob(file.base64, file.contentType), fileName: file.fileName };
}
