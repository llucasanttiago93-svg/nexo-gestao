import { FileDown } from "lucide-react";

import Button from "@/components/ui/Button";
import { useInvoiceFileDownload } from "@/features/fiscal/hooks/useInvoiceFileDownload";

import type { FiscalDocument } from "@/features/fiscal/fiscal.types";

const LINK_CLASS =
  "inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--color-border)] bg-white px-4 text-sm font-medium text-[var(--color-text-primary)] transition hover:bg-slate-50";

const FILES = [
  { kind: "pdf", label: "Baixar PDF (DANFE)", url: (document: FiscalDocument) => document.pdfUrl },
  { kind: "xml", label: "Baixar XML", url: (document: FiscalDocument) => document.xmlUrl },
] as const;

/** PDF (DANFE) e XML da nota autorizada: pelo link pronto ou buscando no servidor. */
export function InvoiceFileLinks({ document }: { document: FiscalDocument }) {
  const files = useInvoiceFileDownload(document);
  if (document.imported) {
    return (
      <>
        <Button variant="secondary" loading={files.loading === "xml"} onClick={() => files.download("xml")}>
          <FileDown className="h-4 w-4" aria-hidden="true" />
          Baixar XML
        </Button>
        {files.error && <p className="w-full text-sm text-red-700">{files.error}</p>}
      </>
    );
  }
  const ready = document.provider && (document.status === "authorized" || document.status === "cancelled");
  if (!ready && !document.pdfUrl && !document.xmlUrl) return null;

  return (
    <>
      {FILES.map((file) => {
        const url = file.url(document);
        if (url) {
          return (
            <a key={file.kind} href={url} target="_blank" rel="noreferrer" className={LINK_CLASS}>
              <FileDown className="h-4 w-4" aria-hidden="true" />
              {file.label}
            </a>
          );
        }
        return (
          <Button key={file.kind} variant="secondary" loading={files.loading === file.kind} onClick={() => files.download(file.kind)}>
            <FileDown className="h-4 w-4" aria-hidden="true" />
            {file.label}
          </Button>
        );
      })}
      {files.error && <p className="w-full text-sm text-red-700">{files.error}</p>}
    </>
  );
}
