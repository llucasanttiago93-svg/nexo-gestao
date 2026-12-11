import { Link } from "react-router-dom";
import { Receipt } from "lucide-react";

import Button from "@/components/ui/Button";
import { InvoiceStatusBadge } from "@/features/fiscal/components/InvoiceStatusBadge";
import { useQuickReceipt } from "@/features/fiscal/hooks/useQuickReceipt";
import { Can } from "@/features/permissions/components/Can";

const LINK_CLASS = "inline-flex h-10 items-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800";

/** Cupom fiscal (NFC-e) da venda que acabou de ser feita no caixa. */
export function QuickReceiptButton({ orderId }: { orderId: string }) {
  const receipt = useQuickReceipt(orderId);

  if (receipt.checking) return null;

  if (!receipt.ready) {
    return (
      <p className="text-xs leading-5 text-slate-500">
        Para emitir cupom fiscal no caixa, conecte o provedor e cadastre o CSC em{" "}
        <Link to="/invoices/settings" className="font-medium underline">
          Notas fiscais &gt; Configurar
        </Link>
        .
      </p>
    );
  }

  return (
    <Can permission="invoices.create">
      <div className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
        {receipt.document ? (
          <div className="space-y-1 text-sm">
            <InvoiceStatusBadge document={receipt.document} />
            <p className="text-slate-700">{receipt.resultText}</p>
          </div>
        ) : (
          <p className="text-sm text-slate-700">O cliente quer cupom fiscal?</p>
        )}
        {receipt.error && <p className="text-sm text-red-700">{receipt.error}</p>}

        <div className="flex flex-wrap gap-2">
          {receipt.document?.pdfUrl && (
            <a href={receipt.document.pdfUrl} target="_blank" rel="noreferrer" className={LINK_CLASS}>
              Imprimir cupom
            </a>
          )}
          {receipt.document ? (
            <Link to={`/invoices/${receipt.document.id}`} className={LINK_CLASS}>
              Abrir nota
            </Link>
          ) : (
            <Button loading={receipt.isIssuing} onClick={receipt.issue}>
              <Receipt className="h-4 w-4" aria-hidden="true" />
              Emitir cupom fiscal
            </Button>
          )}
        </div>
      </div>
    </Can>
  );
}
