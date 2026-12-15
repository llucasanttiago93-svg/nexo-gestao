import { ExternalLink } from "lucide-react";

import { CARRIER_LABELS } from "@/features/shipping/shipping.constants";
import { getTrackingUrl } from "@/features/shipping/shipping.rules";

import type { Shipment } from "@/features/shipping/shipping.types";

const money = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const dateTime = (value: string) => new Date(value).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

/** Transportadora, código de rastreio e último andamento. */
export function ShipmentDetails({ shipment }: { shipment: Shipment }) {
  const url = getTrackingUrl(shipment.carrier, shipment.trackingCode);
  const carrier = [CARRIER_LABELS[shipment.carrier], shipment.serviceName].filter(Boolean).join(" · ");

  return (
    <dl className="mt-4 space-y-3 text-sm">
      <div>
        <dt className="text-xs text-[var(--color-text-muted)]">Transportadora</dt>
        <dd className="mt-0.5 font-medium text-[var(--color-text-primary)]">{carrier}</dd>
      </div>

      {shipment.trackingCode && (
        <div>
          <dt className="text-xs text-[var(--color-text-muted)]">Código de rastreio</dt>
          <dd className="mt-0.5 flex flex-wrap items-center gap-2">
            <span className="select-all font-mono font-semibold tracking-wide text-[var(--color-text-primary)]">{shipment.trackingCode}</span>
            {url && (
              <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-primary)] hover:underline">
                Acompanhar <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </dd>
        </div>
      )}

      {shipment.trackingStatus && (
        <div>
          <dt className="text-xs text-[var(--color-text-muted)]">Andamento</dt>
          <dd className="mt-0.5 text-[var(--color-text-primary)]">
            {shipment.trackingStatus}
            {shipment.trackingUpdatedAt && <span className="block text-xs text-[var(--color-text-muted)]">{dateTime(shipment.trackingUpdatedAt)}</span>}
          </dd>
        </div>
      )}

      {shipment.freightCost !== null && (
        <div>
          <dt className="text-xs text-[var(--color-text-muted)]">Frete pago</dt>
          <dd className="mt-0.5 text-[var(--color-text-primary)]">{money(shipment.freightCost)}</dd>
        </div>
      )}
    </dl>
  );
}
