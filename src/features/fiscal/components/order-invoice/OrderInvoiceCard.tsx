import { useState } from "react";
import { FileText } from "lucide-react";
import { Link } from "react-router-dom";

import Button from "@/components/ui/Button";
import { InvoiceStatusBadge } from "@/features/fiscal/components/InvoiceStatusBadge";
import { IssueInvoiceModal } from "@/features/fiscal/components/order-invoice/IssueInvoiceModal";
import { describeDocument } from "@/features/fiscal/fiscal.format";
import { useOrderFiscalDocumentsQuery } from "@/features/fiscal/hooks/fiscal.queries";
import { Can } from "@/features/permissions/components/Can";

/** Notas do pedido e o botão para emitir. */
export function OrderInvoiceCard({ orderId }: { orderId: string }) {
  const [open, setOpen] = useState(false);
  const { data: documents = [] } = useOrderFiscalDocumentsQuery(orderId);

  return (
    <section className="rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
          <FileText className="h-4 w-4" aria-hidden="true" />
        </div>
        <h2 className="text-sm font-semibold text-[var(--color-text-primary)]">Nota fiscal</h2>
      </div>

      {documents.length === 0 && (
        <p className="mt-3 text-xs leading-5 text-[var(--color-text-muted)]">Este pedido ainda não tem nota fiscal.</p>
      )}

      <ul className="mt-3 space-y-2">
        {documents.map((document) => (
          <li key={document.id}>
            <Link to={`/invoices/${document.id}`} className="flex flex-col gap-1 rounded-lg border border-[var(--color-border)] p-2.5 hover:bg-slate-50">
              <span className="text-sm font-medium text-[var(--color-text-primary)]">{describeDocument(document)}</span>
              <InvoiceStatusBadge document={document} />
            </Link>
          </li>
        ))}
      </ul>

      <Can permission="invoices.create">
        <Button size="sm" className="mt-4 w-full" onClick={() => setOpen(true)}>
          Emitir nota fiscal
        </Button>
        {open && <IssueInvoiceModal orderId={orderId} open={open} onClose={() => setOpen(false)} />}
      </Can>
    </section>
  );
}
