import { useState } from "react";

import { useSaveManualShipmentMutation } from "@/features/shipping/hooks/shipping.mutations";
import { getErrorMessage } from "@/utils/errors";

import type { ShippingCarrier } from "@/features/shipping/shipping.types";

const toMoney = (text: string) => (text.trim() ? Number(text.replace(/\./g, "").replace(",", ".")) : null);

/** "Informar rastreio": transportadora, serviço, código e frete pago. */
export function useManualTrackingForm(orderId: string, onDone: () => void) {
  const mutation = useSaveManualShipmentMutation();
  const [carrier, setCarrier] = useState<ShippingCarrier>("correios");
  const [serviceName, setServiceName] = useState("");
  const [trackingCode, setTrackingCode] = useState("");
  const [freight, setFreight] = useState("");

  function submit() {
    mutation.mutate(
      { orderId, carrier, serviceName, trackingCode, freightCost: toMoney(freight) },
      { onSuccess: onDone },
    );
  }

  return {
    carrier,
    setCarrier,
    serviceName,
    setServiceName,
    trackingCode,
    setTrackingCode,
    freight,
    setFreight,
    submit,
    isSaving: mutation.isPending,
    error: mutation.isError ? getErrorMessage(mutation.error, "Não foi possível salvar o rastreio") : null,
  };
}
