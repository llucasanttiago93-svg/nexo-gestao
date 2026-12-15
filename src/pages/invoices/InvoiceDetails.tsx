import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { InvoiceActions } from "@/features/fiscal/components/invoice-details/InvoiceActions";
import { InvoiceCorrections } from "@/features/fiscal/components/invoice-details/InvoiceCorrections";
import { InvoiceItemsTable } from "@/features/fiscal/components/invoice-details/InvoiceItemsTable";
import { InvoiceRecipientCard } from "@/features/fiscal/components/invoice-details/InvoiceRecipientCard";
import { InvoiceStatusPanel } from "@/features/fiscal/components/invoice-details/InvoiceStatusPanel";
import { describeDocument } from "@/features/fiscal/fiscal.format";
import { useFiscalDocumentQuery } from "@/features/fiscal/hooks/fiscal.queries";

export function InvoiceDetails() {
  const { id } = useParams<{ id: string }>();
  const { data: document, isLoading, isError, error, refetch } = useFiscalDocumentQuery(id);

  if (isLoading) return <div className="h-96 animate-pulse rounded-xl bg-white" />;

  if (isError || !document) {
    return <ErrorPanel title="Não foi possível abrir a nota fiscal" error={error} onRetry={() => void refetch()} showHomeLink />;
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <div>
        <Link to="/invoices" className="inline-flex items-center gap-1 text-sm text-[var(--color-text-secondary)]">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Notas fiscais
        </Link>
        <h1 className="mt-2 text-xl font-semibold text-[var(--color-text-primary)]">{describeDocument(document)}</h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          {document.imported ? "Nota emitida pelo Bling, trazida para consulta." : "Confira, envie para a SEFAZ e baixe o PDF e o XML."}
        </p>
      </div>

      <InvoiceActions document={document} />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5">
          <InvoiceStatusPanel document={document} />
          <InvoiceItemsTable document={document} />
          {!document.imported && <InvoiceCorrections document={document} />}
        </div>
        <InvoiceRecipientCard document={document} />
      </div>
    </div>
  );
}
