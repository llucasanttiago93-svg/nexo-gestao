import { useState } from "react";

import { getInvoiceFile, type InvoiceFileKind } from "@/features/fiscal/services/fiscal-files.service";
import { getErrorMessage } from "@/utils/errors";
import { saveBlob } from "@/utils/files";

/** Baixa o PDF ou o XML da nota (pelo servidor ou, nas notas do Bling, o XML guardado). */
export function useInvoiceFileDownload(document: { id: string; imported?: boolean; accessKey?: string | null }) {
  const [loading, setLoading] = useState<InvoiceFileKind | null>(null);
  const [error, setError] = useState<string | null>(null);

  const download = (kind: InvoiceFileKind) => {
    setError(null);
    setLoading(kind);
    getInvoiceFile(document, kind)
      .then(({ blob, fileName }) => saveBlob(blob, fileName))
      .catch((reason: unknown) => setError(getErrorMessage(reason)))
      .finally(() => setLoading(null));
  };

  return { download, loading, error };
}
