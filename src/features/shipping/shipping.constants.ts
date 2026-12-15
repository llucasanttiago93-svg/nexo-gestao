import type { ShippingCarrier } from "@/features/shipping/shipping.types";

export const CARRIER_LABELS: Record<ShippingCarrier, string> = {
  correios: "Correios",
  jadlog: "Jadlog",
  loggi: "Loggi",
  jt: "J&T Express",
  melhor_envio: "Melhor Envio",
  own: "Entrega própria (motoboy, retirada...)",
  other: "Outra transportadora",
};

/** Opções do "Informar rastreio" (Melhor Envio fica de fora: entra pela integração). */
export const MANUAL_CARRIER_OPTIONS: { value: ShippingCarrier; label: string }[] = (
  ["correios", "jadlog", "loggi", "jt", "own", "other"] as const
).map((value) => ({ value, label: CARRIER_LABELS[value] }));
