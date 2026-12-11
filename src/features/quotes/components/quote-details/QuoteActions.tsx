import { Check, MessageCircle, Printer, RotateCcw, ShoppingCart, X } from "lucide-react";

import Button from "@/components/ui/Button";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { Can } from "@/features/permissions/components/Can";
import { PixChargeButton } from "@/features/pix/components/PixChargeButton";
import { useQuoteActions } from "@/features/quotes/hooks/useQuoteActions";
import { canConvertQuote } from "@/features/quotes/quotes.rules";

import type { QuoteDetails } from "@/features/quotes/quotes.types";

const LINK_CLASS =
  "inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--color-border)] bg-white px-4 text-sm font-medium text-[var(--color-text-primary)] transition hover:bg-slate-50";

export function QuoteActions({ quote }: { quote: QuoteDetails }) {
  const actions = useQuoteActions(quote);
  const pending = canConvertQuote(quote);

  return (
    <section className="space-y-3 print:hidden">
      <div className="flex flex-wrap gap-2">
        {pending && (
          <Can permission="orders.create">
            <Button loading={actions.isConverting} disabled={actions.isBusy} onClick={actions.toOrder}>
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
              Transformar em pedido
            </Button>
            {quote.status === "open" && (
              <Button variant="secondary" disabled={actions.isBusy} onClick={actions.approve}>
                <Check className="h-4 w-4" aria-hidden="true" />
                Cliente aprovou
              </Button>
            )}
            <Button variant="ghost" disabled={actions.isBusy} onClick={actions.reject}>
              <X className="h-4 w-4" aria-hidden="true" />
              Cliente recusou
            </Button>
          </Can>
        )}
        {quote.status === "rejected" && (
          <Can permission="orders.create">
            <Button variant="secondary" disabled={actions.isBusy} onClick={actions.reopen}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reabrir orçamento
            </Button>
          </Can>
        )}
        <a href={actions.whatsappUrl} target="_blank" rel="noreferrer" className={LINK_CLASS}>
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          Enviar pelo WhatsApp
        </a>
        {pending && (
          <PixChargeButton
            amount={quote.total}
            reference={`ORC${quote.number}`}
            title={`Orçamento #${quote.number}`}
            phone={quote.customerPhone}
          />
        )}
        <Button variant="secondary" onClick={actions.print}>
          <Printer className="h-4 w-4" aria-hidden="true" />
          Imprimir ou salvar PDF
        </Button>
      </div>
      {pending && (
        <p className="text-xs leading-5 text-[var(--color-text-muted)]">
          Ao virar pedido, o estoque é baixado e a conta a receber é criada. O pedido usa o preço atual de cada produto.
        </p>
      )}
      {actions.message && <InlineAlert message={actions.message} />}
    </section>
  );
}
