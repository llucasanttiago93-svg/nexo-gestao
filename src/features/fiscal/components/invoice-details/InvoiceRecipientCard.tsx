import { Link } from "react-router-dom";

import { formatDocument } from "@/utils/documents";

import type { FiscalDocument } from "@/features/fiscal/fiscal.types";

/** Cliente da nota e o pedido de origem. */
export function InvoiceRecipientCard({ document }: { document: FiscalDocument }) {
  return (
    <section className="rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-sm sm:p-5">
      <h2 className="text-sm font-semibold text-[var(--color-text-primary)]">Cliente</h2>
      <p className="mt-2 text-sm text-[var(--color-text-primary)]">{document.recipientName || "Consumidor não identificado"}</p>
      {document.recipientDocument && (
        <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">{formatDocument(document.recipientDocument)}</p>
      )}

      {document.orderId && (
        <Link to={`/orders/${document.orderId}`} className="mt-4 inline-block text-sm font-medium text-[var(--color-primary)]">
          Ver pedido de origem
        </Link>
      )}
    </section>
  );
}
