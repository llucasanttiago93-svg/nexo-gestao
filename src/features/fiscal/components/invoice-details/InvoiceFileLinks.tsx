import { FileDown } from "lucide-react";

import type { FiscalDocument } from "@/features/fiscal/fiscal.types";

const LINK_CLASS =
  "inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--color-border)] bg-white px-4 text-sm font-medium text-[var(--color-text-primary)] transition hover:bg-slate-50";

/** PDF (DANFE) e XML da nota autorizada. */
export function InvoiceFileLinks({ document }: { document: FiscalDocument }) {
  if (!document.pdfUrl && !document.xmlUrl) return null;

  return (
    <>
      {document.pdfUrl && (
        <a href={document.pdfUrl} target="_blank" rel="noreferrer" className={LINK_CLASS}>
          <FileDown className="h-4 w-4" aria-hidden="true" />
          Baixar PDF (DANFE)
        </a>
      )}
      {document.xmlUrl && (
        <a href={document.xmlUrl} target="_blank" rel="noreferrer" className={LINK_CLASS}>
          <FileDown className="h-4 w-4" aria-hidden="true" />
          Baixar XML
        </a>
      )}
    </>
  );
}
