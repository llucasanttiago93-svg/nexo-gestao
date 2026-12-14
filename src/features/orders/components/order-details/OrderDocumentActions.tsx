import { Copy, MessageCircle, Printer } from "lucide-react";
import { Link } from "react-router-dom";

import { Can } from "@/features/permissions/components/Can";
import { toOrderCopy } from "@/features/orders/orders.copy.rules";

import { useOrderDocument } from "@/features/orders/hooks/useOrderDocument";

import type { OrderDetails } from "@/features/orders/orders.types";

const BUTTON = "inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm font-medium text-[var(--color-text-primary)] hover:bg-slate-50";

/** Imprimir o pedido, mandar no WhatsApp do cliente ou repetir o pedido. */
export function OrderDocumentActions({ order }: { order: OrderDetails }) {
  const actions = useOrderDocument(order);

  return (
    <div className="space-y-2">
    <div className="flex gap-2">
      <button type="button" onClick={actions.print} className={BUTTON}>
        <Printer className="h-4 w-4" /> Imprimir pedido
      </button>
      <a href={actions.whatsappUrl} target="_blank" rel="noreferrer" className={BUTTON}
        title={actions.hasPhone ? "Abre o WhatsApp com o resumo do pedido" : "O cliente não tem telefone: o WhatsApp vai pedir para escolher o contato"}>
        <MessageCircle className="h-4 w-4" /> WhatsApp
      </a>
    </div>
    <Can permission="orders.create">
      <Link to="/orders/new" state={{ copy: toOrderCopy(order) }} className={`${BUTTON} w-full`}
        title="Abre um pedido novo com o mesmo cliente e os mesmos produtos, com o preço de hoje">
        <Copy className="h-4 w-4" /> Repetir pedido
      </Link>
    </Can>
    </div>
  );
}
