import { MessageCircle, Printer, RefreshCw, Truck } from "lucide-react";

import Button from "@/components/ui/Button";
import { Can } from "@/features/permissions/components/Can";

import type { useShipmentActions } from "@/features/shipping/hooks/useShipmentActions";
import type { useShippingPrint } from "@/features/shipping/hooks/useShippingPrint";
import type { Shipment } from "@/features/shipping/shipping.types";

interface ShipmentActionsProps {
  shipment: Shipment;
  print: ReturnType<typeof useShippingPrint>;
  actions: ReturnType<typeof useShipmentActions>;
  /** Contrato dos Correios ligado (dá para consultar o rastreio pelo Nexo). */
  correiosConnected: boolean;
}

const LINK = "inline-flex w-full items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50";

/** Botões do pedido que já tem envio. */
export function ShipmentActions({ shipment, print, actions, correiosConnected }: ShipmentActionsProps) {
  const hasLabel = shipment.source !== "manual";
  const canTrack = correiosConnected && shipment.carrier === "correios" && Boolean(shipment.trackingCode);

  return (
    <div className="mt-4 space-y-2">
      <Button size="sm" className="w-full" onClick={hasLabel ? print.printCorreiosLabel : print.printAddressLabel} loading={print.loading}>
        <Printer className="h-4 w-4" aria-hidden="true" /> {hasLabel ? "Imprimir etiqueta" : "Imprimir etiqueta de endereço"}
      </Button>

      <a href={print.whatsappUrl} target="_blank" rel="noreferrer" className={LINK}>
        <MessageCircle className="h-4 w-4" aria-hidden="true" /> Avisar cliente no WhatsApp
      </a>

      {canTrack && (
        <Button size="sm" variant="secondary" className="w-full" onClick={actions.refreshTracking} loading={actions.isRefreshing}>
          <RefreshCw className="h-4 w-4" aria-hidden="true" /> Atualizar rastreio
        </Button>
      )}

      <Can permission="orders.edit">
        {actions.canMarkShipped && (
          <Button size="sm" variant="secondary" className="w-full" onClick={actions.markShipped} loading={actions.isMarking}>
            <Truck className="h-4 w-4" aria-hidden="true" /> Marcar pedido como enviado
          </Button>
        )}
        <button type="button" onClick={actions.cancelShipment} disabled={actions.isCancelling} className="w-full py-1 text-xs text-slate-500 hover:text-red-700 disabled:opacity-50">
          {hasLabel ? "Cancelar etiqueta" : "Remover envio"}
        </button>
      </Can>
    </div>
  );
}
