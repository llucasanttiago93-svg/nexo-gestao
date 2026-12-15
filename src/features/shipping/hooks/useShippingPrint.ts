import { useState } from "react";

import { useCustomerQuery } from "@/features/customers/hooks/customers.queries";
import { useCompanyProfileQuery } from "@/features/settings/hooks/settings.queries";
import { getLabelPdf } from "@/features/shipping/services/shipping-labels.service";
import { CARRIER_LABELS } from "@/features/shipping/shipping.constants";
import { buildAddressLabelHtml, buildTrackingMessage, type LabelParty } from "@/features/shipping/shipping.label.format";
import { getTrackingUrl } from "@/features/shipping/shipping.rules";
import { getErrorMessage } from "@/utils/errors";
import { saveBlob } from "@/utils/files";
import { printHtml } from "@/utils/print";
import { buildWhatsAppUrl } from "@/utils/whatsapp";

import type { Order } from "@/features/orders/orders.types";
import type { Shipment } from "@/features/shipping/shipping.types";

interface AddressSource {
  name?: string | null;
  phone?: string | null;
  zip: string | null;
  address: string | null;
  number: string | null;
  complement: string | null;
  neighborhood: string | null;
  city: string | null;
  state: string | null;
}

const EMPTY_ADDRESS: AddressSource = { zip: null, address: null, number: null, complement: null, neighborhood: null, city: null, state: null };

const toLabelParty =(source: AddressSource, name: string): LabelParty => ({
  name,
  street: source.address,
  number: source.number,
  complement: source.complement,
  district: source.neighborhood,
  city: source.city,
  state: source.state,
  zipCode: source.zip,
  phone: source.phone ?? null,
});

/** Imprimir a etiqueta (dos Correios ou de endereço) e avisar o cliente no WhatsApp. */
export function useShippingPrint(order: Order, shipment: Shipment | null) {
  const customer = useCustomerQuery(order.customerId ?? undefined).data;
  const company = useCompanyProfileQuery().data;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const carrier = shipment ? CARRIER_LABELS[shipment.carrier] : null;

  function printAddressLabel() {
    const recipient = toLabelParty(customer ? { ...customer, zip: customer.zipCode } : EMPTY_ADDRESS, customer?.name ?? order.customerName);
    const sender = toLabelParty(company ? { ...company, zip: company.zip_code } : EMPTY_ADDRESS, company?.name ?? "");
    const carrierText = [carrier, shipment?.serviceName].filter(Boolean).join(" · ") || null;
    printHtml(buildAddressLabelHtml({ orderNumber: order.orderNumber, sender, recipient, carrierText, trackingCode: shipment?.trackingCode ?? null, weightKg: shipment?.size?.weightKg ?? null }));
  }

  /** A janela abre já no clique (senão o navegador bloqueia) e recebe o PDF quando ele chega. */
  function printCorreiosLabel() {
    if (!shipment) return;
    const tab = window.open("", "_blank");
    setError(null);
    setLoading(true);
    getLabelPdf(shipment.id)
      .then((blob) => {
        const url = URL.createObjectURL(blob);
        if (tab) tab.location.href = url;
        else saveBlob(blob, `etiqueta-${shipment.trackingCode ?? order.orderNumber}.pdf`);
      })
      .catch((reason: unknown) => {
        tab?.close();
        setError(getErrorMessage(reason, "Não foi possível baixar a etiqueta"));
      })
      .finally(() => setLoading(false));
  }

  const message = buildTrackingMessage({
    orderNumber: order.orderNumber,
    companyName: company?.name ?? "",
    carrier: carrier ?? "",
    trackingCode: shipment?.trackingCode ?? null,
    url: shipment ? getTrackingUrl(shipment.carrier, shipment.trackingCode) : null,
  });

  return {
    printAddressLabel,
    printCorreiosLabel,
    loading,
    error,
    whatsappUrl: buildWhatsAppUrl(customer?.phone ?? order.customerPhone, message),
  };
}
