import { invokeFiscalFunction } from "@/features/fiscal/repositories/fiscal-function.repository";
import { base64ToBlob } from "@/utils/files";

export type InvoiceFileKind = "pdf" | "xml";

interface FileResponse {
  base64: string;
  contentType: string;
  fileName: string;
}

/** PDF (DANFE) ou XML da nota, buscado pelo servidor no provedor. */
export async function getInvoiceFile(documentId: string, kind: InvoiceFileKind): Promise<{ blob: Blob; fileName: string }> {
  const file = await invokeFiscalFunction<FileResponse>("file", { documentId, kind });
  return { blob: base64ToBlob(file.base64, file.contentType), fileName: file.fileName };
}
