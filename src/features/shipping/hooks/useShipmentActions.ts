import { useUpdateOrderStatusMutation } from "@/features/orders/hooks/orders.mutations";
import { useCancelShipmentMutation, useRefreshTrackingMutation } from "@/features/shipping/hooks/shipping.mutations";
import { canMarkShipped } from "@/features/shipping/shipping.rules";
import { getErrorMessage } from "@/utils/errors";

import type { Order } from "@/features/orders/orders.types";
import type { Shipment } from "@/features/shipping/shipping.types";

const CANCEL_WARNING = {
  manual: "Remover este envio do pedido? O rastreio sai do pedido (nada muda na transportadora).",
  label: "Cancelar a etiqueta nos Correios? Só dá certo se o pacote ainda não foi postado. Depois dá para gerar outra.",
};

/** Cancelar o envio, atualizar o rastreio e marcar o pedido como enviado. */
export function useShipmentActions(order: Order, shipment: Shipment | null) {
  const cancel = useCancelShipmentMutation();
  const refresh = useRefreshTrackingMutation();
  const status = useUpdateOrderStatusMutation();

  function cancelShipment() {
    if (!shipment) return;
    if (!window.confirm(shipment.source === "manual" ? CANCEL_WARNING.manual : CANCEL_WARNING.label)) return;
    cancel.mutate(shipment);
  }

  const failed = cancel.error ?? refresh.error ?? status.error;
  return {
    cancelShipment,
    isCancelling: cancel.isPending,
    refreshTracking: () => shipment && refresh.mutate(shipment),
    isRefreshing: refresh.isPending,
    canMarkShipped: canMarkShipped(order.status),
    markShipped: () => status.mutate({ orderId: order.id, status: "shipped" }),
    isMarking: status.isPending,
    error: failed ? getErrorMessage(failed, "Não foi possível atualizar o envio") : null,
  };
}
