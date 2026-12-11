import { useState } from "react";
import { FilePenLine } from "lucide-react";

import Button from "@/components/ui/Button";
import { CorrectionModal } from "@/features/fiscal/components/invoice-details/CorrectionModal";
import { formatDateTime } from "@/features/fiscal/fiscal.format";
import { useFiscalCorrectionsQuery } from "@/features/fiscal/hooks/fiscal.queries";
import { Can } from "@/features/permissions/components/Can";

import type { FiscalDocument } from "@/features/fiscal/fiscal.types";

/** Cartas de correção da NF-e autorizada e o botão para mandar uma nova. */
export function InvoiceCorrections({ document }: { document: FiscalDocument }) {
  const enabled = document.model === "nfe" && (document.status === "authorized" || document.status === "cancelled");
  const { data: corrections = [] } = useFiscalCorrectionsQuery(document.id, enabled);
  const [open, setOpen] = useState(false);

  if (!enabled || (document.status === "cancelled" && corrections.length === 0)) return null;

  return (
    <section className="space-y-3 rounded-xl border border-[var(--color-border)] bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold text-[var(--color-text-primary)]">Cartas de correção</h2>
          <p className="text-sm text-[var(--color-text-secondary)]">Para consertar um erro pequeno sem cancelar a nota.</p>
        </div>
        {document.status === "authorized" && corrections.length < 20 && (
          <Can permission="invoices.create">
            <Button variant="secondary" onClick={() => setOpen(true)}>
              <FilePenLine className="h-4 w-4" aria-hidden="true" />
              Corrigir nota
            </Button>
          </Can>
        )}
      </div>

      {corrections.length === 0 ? (
        <p className="text-sm text-[var(--color-text-muted)]">Nenhuma correção feita nesta nota.</p>
      ) : (
        <ol className="space-y-2">
          {corrections.map((item) => (
            <li key={item.id} className="rounded-lg bg-gray-50 p-3 text-sm">
              <p className="text-xs text-[var(--color-text-muted)]">
                {item.sequence}ª carta · {formatDateTime(item.createdAt)}
                {item.sequence === corrections[0].sequence ? " · é a que vale" : ""}
              </p>
              <p className="mt-1 text-[var(--color-text-primary)]">{item.correction}</p>
            </li>
          ))}
        </ol>
      )}

      {open && <CorrectionModal documentId={document.id} previous={corrections} onClose={() => setOpen(false)} />}
    </section>
  );
}
