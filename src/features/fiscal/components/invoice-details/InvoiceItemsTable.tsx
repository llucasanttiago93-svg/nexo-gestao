import { formatCurrency, getInvoiceLines } from "@/features/fiscal/fiscal.format";

import type { FiscalDocument } from "@/features/fiscal/fiscal.types";

/** Produtos que estão na nota. */
export function InvoiceItemsTable({ document }: { document: FiscalDocument }) {
  const lines = getInvoiceLines(document.payload);

  return (
    <section className="rounded-xl border border-[var(--color-border)] bg-white shadow-sm">
      <h2 className="border-b border-[var(--color-border)] px-4 py-3 text-sm font-semibold text-[var(--color-text-primary)] sm:px-5">
        Produtos da nota
      </h2>

      <ul className="divide-y divide-[var(--color-border)]">
        {lines.map((line, index) => (
          <li key={`${line.code}-${index}`} className="flex items-start justify-between gap-4 px-4 py-3 sm:px-5">
            <div className="min-w-0">
              <p className="text-sm font-medium text-[var(--color-text-primary)]">{line.name}</p>
              <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                {line.quantity} × {formatCurrency(line.unitPrice)} · NCM {line.ncm || "—"} · CFOP {line.cfop}
              </p>
            </div>
            <span className="text-sm font-semibold text-[var(--color-text-primary)]">{formatCurrency(line.total)}</span>
          </li>
        ))}
      </ul>

      <div className="flex justify-between border-t border-[var(--color-border)] px-4 py-3 text-sm font-semibold sm:px-5">
        <span>Total da nota</span>
        <span>{formatCurrency(document.total)}</span>
      </div>
    </section>
  );
}
