import { MessageCircle, Printer } from "lucide-react";

import { useOrderDocument } from "@/features/orders/hooks/useOrderDocument";

import type { OrderDetails } from "@/features/orders/orders.types";

const BUTTON = "inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm font-medium text-[var(--color-text-primary)] hover:bg-slate-50";

/** Imprimir o pedido ou mandar no WhatsApp do cliente. */
export function OrderDocumentActions({ order }: { order: OrderDetails }) {
  const actions = useOrderDocument(order);

  return (
    <div className="flex gap-2">
      <button type="button" onClick={actions.print} className={BUTTON}>
        <Printer className="h-4 w-4" /> Imprimir pedido
      </button>
      <a href={actions.whatsappUrl} target="_blank" rel="noreferrer" className={BUTTON}
        title={actions.hasPhone ? "Abre o WhatsApp com o resumo do pedido" : "O cliente não tem telefone: o WhatsApp vai pedir para escolher o contato"}>
        <MessageCircle className="h-4 w-4" /> WhatsApp
      </a>
    </div>
  );
}
