import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

import { InvoiceStatusBadge } from "@/features/fiscal/components/InvoiceStatusBadge";
import { describeDocument, formatCurrency, formatDateTime } from "@/features/fiscal/fiscal.format";

import type { FiscalDocument } from "@/features/fiscal/fiscal.types";

/** Lista de notas (cartões no celular, linhas no computador). */
export function InvoiceList({ documents }: { documents: FiscalDocument[] }) {
  return (
    <ul className="divide-y divide-[var(--color-border)] overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-sm">
      {documents.map((document) => (
        <li key={document.id}>
          <Link
            to={`/invoices/${document.id}`}
            className="flex items-center gap-4 px-4 py-3 transition hover:bg-slate-50 sm:px-5"
          >
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[var(--color-text-primary)]">{describeDocument(document)}</p>
              <p className="mt-0.5 truncate text-xs text-[var(--color-text-secondary)]">
                {document.recipientName || "Consumidor não identificado"} · {formatDateTime(document.issuedAt ?? document.createdAt)}
              </p>
            </div>

            <div className="flex flex-col items-end gap-1">
              <span className="text-sm font-semibold text-[var(--color-text-primary)]">{formatCurrency(document.total)}</span>
              <InvoiceStatusBadge document={document} />
            </div>

            <ChevronRight className="h-4 w-4 shrink-0 text-[var(--color-text-muted)]" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
