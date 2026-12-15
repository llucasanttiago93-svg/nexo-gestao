import { useState } from "react";
import { Package } from "lucide-react";

import { InlineAlert } from "@/components/ui/InlineAlert";
import { CorreiosLabelModal } from "@/features/shipping/components/order-shipping/CorreiosLabelModal";
import { ManualTrackingModal } from "@/features/shipping/components/order-shipping/ManualTrackingModal";
import { NoShipmentActions } from "@/features/shipping/components/order-shipping/NoShipmentActions";
import { ShipmentActions } from "@/features/shipping/components/order-shipping/ShipmentActions";
import { ShipmentDetails } from "@/features/shipping/components/order-shipping/ShipmentDetails";
import { useOrderShipmentQuery, useShippingSettingsQuery } from "@/features/shipping/hooks/shipping.queries";
import { useShipmentActions } from "@/features/shipping/hooks/useShipmentActions";
import { useShippingPrint } from "@/features/shipping/hooks/useShippingPrint";
import { getErrorMessage } from "@/utils/errors";

import type { Order } from "@/features/orders/orders.types";

type OpenModal = "label" | "manual" | null;

/** Envio do pedido: etiqueta, rastreio e aviso ao cliente. */
export function OrderShippingCard({ order }: { order: Order }) {
  const [modal, setModal] = useState<OpenModal>(null);
  const shipmentQuery = useOrderShipmentQuery(order.id);
  const settings = useShippingSettingsQuery().data;
  const shipment = shipmentQuery.data ?? null;
  const print = useShippingPrint(order, shipment);
  const actions = useShipmentActions(order, shipment);
  const correiosConnected = Boolean(settings?.correiosConnectedAt);
  const error = print.error ?? actions.error;

  return (
    <section className="rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
          <Package className="h-4 w-4" aria-hidden="true" />
        </div>
        <h2 className="text-sm font-semibold text-[var(--color-text-primary)]">Envio</h2>
      </div>

      {shipmentQuery.isLoading && <div className="mt-4 h-16 animate-pulse rounded-lg bg-slate-100" />}
      {shipmentQuery.isError && <div className="mt-3"><InlineAlert message={getErrorMessage(shipmentQuery.error, "Não foi possível carregar o envio")} /></div>}

      {shipment && (
        <>
          <ShipmentDetails shipment={shipment} />
          <ShipmentActions shipment={shipment} print={print} actions={actions} correiosConnected={correiosConnected} />
        </>
      )}

      {shipmentQuery.isSuccess && !shipment && (
        order.status === "cancelled" ? (
          <p className="mt-3 text-xs leading-5 text-[var(--color-text-muted)]">Pedido cancelado: não vai ser enviado.</p>
        ) : (
          <>
            <p className="mt-3 text-xs leading-5 text-[var(--color-text-muted)]">Este pedido ainda não foi enviado. Gere a etiqueta ou informe o rastreio quando despachar.</p>
            <NoShipmentActions
              correiosConnected={correiosConnected}
              onCreateLabel={() => setModal("label")}
              onManual={() => setModal("manual")}
              onPrintAddress={print.printAddressLabel}
            />
          </>
        )
      )}

      {error && <div className="mt-3"><InlineAlert message={error} /></div>}

      {modal === "label" && <CorreiosLabelModal orderId={order.id} onClose={() => setModal(null)} />}
      {modal === "manual" && <ManualTrackingModal orderId={order.id} onClose={() => setModal(null)} />}
    </section>
  );
}
