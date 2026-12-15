import { CheckCircle2, MessageCircle, Truck, type LucideIcon } from "lucide-react";

import { OPEN_ORDER_STATUSES } from "@/features/orders/orders.constants";
import { useUpdateOrderStatusMutation } from "@/features/orders/hooks/orders.mutations";
import { usePermissions } from "@/features/permissions/hooks/usePermissions";
import { useSettings } from "@/features/settings/hooks/useSettings";
import { buildWhatsAppUrl } from "@/utils/whatsapp";

import type { Order, OrderStatus } from "@/features/orders/orders.types";

const OPEN = OPEN_ORDER_STATUSES;
// Cada atalho tem lugar fixo (mesma largura em todas as linhas): sem ele, fica o espaço vazio e nada desalinha.
const SLOT = "h-8 w-8 shrink-0 xl:w-[6.25rem]";
const BUTTON = `${SLOT} inline-flex items-center justify-center gap-1.5 rounded-lg border text-xs font-medium leading-none transition disabled:opacity-50`;

function ActionContent({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
  return (
    <>
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span className="hidden xl:inline">{label}</span>
    </>
  );
}

/** Atalhos da linha: marcar como enviado ou concluído e mandar mensagem ao cliente. Não abrem o pedido. */
export function OrderRowActions({ order }: { order: Order }) {
  const mutation = useUpdateOrderStatusMutation();
  const { can } = usePermissions();
  const { formatCurrency } = useSettings();
  const canEdit = can("orders.edit");
  const change = (status: OrderStatus) => mutation.mutate({ orderId: order.id, status });
  const message = `Olá, ${order.customerName.split(" ")[0]}! Sobre o seu pedido nº ${order.orderNumber} (${formatCurrency(order.total)}):`;
  const showShip = canEdit && OPEN.includes(order.status);
  const showDone = canEdit && (OPEN.includes(order.status) || order.status === "shipped");

  return (
    <div className="flex justify-end gap-1.5" onClick={(event) => event.stopPropagation()}>
      {showShip ? (
        <button type="button" disabled={mutation.isPending} onClick={() => change("shipped")} title="Marcar como enviado" aria-label="Marcar como enviado"
          className={`${BUTTON} border-indigo-200 text-indigo-700 hover:bg-indigo-50`}>
          <ActionContent icon={Truck} label="Enviado" />
        </button>
      ) : <span className={SLOT} aria-hidden="true" />}
      {showDone ? (
        <button type="button" disabled={mutation.isPending} onClick={() => change("completed")} title="Marcar como concluído" aria-label="Marcar como concluído"
          className={`${BUTTON} border-green-200 text-green-700 hover:bg-green-50`}>
          <ActionContent icon={CheckCircle2} label="Concluir" />
        </button>
      ) : <span className={SLOT} aria-hidden="true" />}
      {order.customerPhone ? (
        <a href={buildWhatsAppUrl(order.customerPhone, message)} target="_blank" rel="noreferrer" title="Mandar mensagem pelo WhatsApp" aria-label="Mandar mensagem pelo WhatsApp"
          className={`${BUTTON} border-slate-200 text-slate-600 hover:bg-slate-50`}>
          <ActionContent icon={MessageCircle} label="WhatsApp" />
        </a>
      ) : <span className={SLOT} aria-hidden="true" />}
    </div>
  );
}
