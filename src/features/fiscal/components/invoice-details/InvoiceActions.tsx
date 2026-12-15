import { useState } from "react";
import { RefreshCw, Send, Trash2, Wrench, XCircle } from "lucide-react";

import Button from "@/components/ui/Button";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { CancelInvoiceModal } from "@/features/fiscal/components/invoice-details/CancelInvoiceModal";
import { InvoiceFileLinks } from "@/features/fiscal/components/invoice-details/InvoiceFileLinks";
import { useInvoiceActions } from "@/features/fiscal/hooks/useInvoiceActions";
import { Can } from "@/features/permissions/components/Can";

import type { FiscalDocument } from "@/features/fiscal/fiscal.types";

const EDITABLE = new Set(["draft", "rejected", "error"]);

/** Botões da nota conforme a situação dela. */
export function InvoiceActions({ document }: { document: FiscalDocument }) {
  const actions = useInvoiceActions(document);
  const [cancelOpen, setCancelOpen] = useState(false);
  const editable = EDITABLE.has(document.status);
  const sent = Boolean(document.provider);

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {editable && (
          <Can permission="invoices.create">
            <Button loading={actions.isSending} disabled={actions.isBusy} onClick={actions.send}>
              <Send className="h-4 w-4" aria-hidden="true" />
              {document.status === "draft" ? "Enviar para a SEFAZ" : "Enviar de novo"}
            </Button>
            {document.orderId && (
              <Button variant="secondary" loading={actions.isRebuilding} disabled={actions.isBusy} onClick={actions.rebuild}>
                <Wrench className="h-4 w-4" aria-hidden="true" />
                Atualizar com os cadastros
              </Button>
            )}
          </Can>
        )}

        {sent && (
          <Button variant="secondary" loading={actions.isRefreshing} disabled={actions.isBusy} onClick={actions.refresh}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Consultar situação
          </Button>
        )}

        <InvoiceFileLinks document={document} />

        {document.status === "authorized" && !document.imported && (
          <Can permission="invoices.cancel">
            <Button variant="danger" disabled={actions.isBusy} onClick={() => setCancelOpen(true)}>
              <XCircle className="h-4 w-4" aria-hidden="true" />
              Cancelar nota
            </Button>
          </Can>
        )}

        {document.status === "draft" && document.number === null && (
          <Can permission="invoices.create">
            <Button variant="ghost" disabled={actions.isBusy} onClick={actions.remove}>
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Apagar rascunho
            </Button>
          </Can>
        )}
      </div>

      {editable && document.orderId && (
        <p className="text-xs leading-5 text-[var(--color-text-muted)]">
          Corrigiu algo no produto, no cliente ou na empresa? Clique em &quot;Atualizar com os cadastros&quot; antes de enviar.
        </p>
      )}

      {actions.message && <InlineAlert message={actions.message} />}

      <CancelInvoiceModal documentId={document.id} open={cancelOpen} onClose={() => setCancelOpen(false)} />
    </section>
  );
}
