import { CheckCircle2, MessageCircle, Truck } from "lucide-react";

import { useUpdateOrderStatusMutation } from "@/features/orders/hooks/orders.mutations";
import { usePermissions } from "@/features/permissions/hooks/usePermissions";
import { useSettings } from "@/features/settings/hooks/useSettings";
import { buildWhatsAppUrl } from "@/utils/whatsapp";

import type { Order, OrderStatus } from "@/features/orders/orders.types";

const BUTTON = "inline-flex h-8 items-center gap-1 rounded-lg border px-2 text-xs font-medium transition disabled:opacity-50";
const OPEN: OrderStatus[] = ["pending", "confirmed", "processing"];

/** Atalhos da linha: marcar como enviado ou concluído e mandar mensagem ao cliente. Não abrem o pedido. */
export function OrderRowActions({ order }: { order: Order }) {
  const mutation = useUpdateOrderStatusMutation();
  const { can } = usePermissions();
  const { formatCurrency } = useSettings();
  const canEdit = can("orders.edit");
  const change = (status: OrderStatus) => mutation.mutate({ orderId: order.id, status });
  const message = `Olá, ${order.customerName.split(" ")[0]}! Sobre o seu pedido nº ${order.orderNumber} (${formatCurrency(order.total)}):`;

  return (
    <div className="flex justify-end gap-1.5" onClick={(event) => event.stopPropagation()}>
      {canEdit && OPEN.includes(order.status) && (
        <button type="button" disabled={mutation.isPending} onClick={() => change("shipped")} title="Marcar como enviado"
          className={`${BUTTON} border-indigo-200 text-indigo-700 hover:bg-indigo-50`}>
          <Truck className="h-3.5 w-3.5" /> Enviado
        </button>
      )}
      {canEdit && (OPEN.includes(order.status) || order.status === "shipped") && (
        <button type="button" disabled={mutation.isPending} onClick={() => change("completed")} title="Marcar como concluído"
          className={`${BUTTON} border-green-200 text-green-700 hover:bg-green-50`}>
          <CheckCircle2 className="h-3.5 w-3.5" /> Concluir
        </button>
      )}
      {order.customerPhone && (
        <a href={buildWhatsAppUrl(order.customerPhone, message)} target="_blank" rel="noreferrer" title="Mandar mensagem pelo WhatsApp"
          className={`${BUTTON} border-slate-200 text-slate-600 hover:bg-slate-50`}>
          <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
        </a>
      )}
    </div>
  );
}
