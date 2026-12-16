import type { OrderShippingDetails, ShippingMode } from "@/features/orders/orders.types";
import type { PackageSize } from "@/features/shipping/shipping.types";

/** Serviço dos Correios escolhido e a caixa usada na conta. */
export interface CorreiosChoice {
  serviceCode: string;
  serviceName: string;
  size: PackageSize;
}

/** Como o pedido chega ao cliente, na ordem dos botões. */
export const SHIPPING_MODES: { value: ShippingMode; label: string; hint: string }[] = [
  { value: "none", label: "Sem frete", hint: "Leva na hora ou retira na loja" },
  { value: "manual", label: "Frete com valor", hint: "Digite quanto cobrar" },
  { value: "correios", label: "Correios", hint: "Calcula pela caixa e pelo CEP" },
  { value: "own_courier", label: "Motoboy próprio", hint: "Entrega da loja" },
];

/** Valor do frete: sem frete é sempre zero; nunca negativo. */
export function resolveShippingValue(mode: ShippingMode, typed: number): number {
  return mode === "none" ? 0 : Math.max(Math.round(typed * 100) / 100, 0);
}

/** O que fica guardado no pedido (o serviço e a caixa só nos Correios, para a nota e a etiqueta). */
export function buildShippingDetails(mode: ShippingMode, correios: CorreiosChoice | null): OrderShippingDetails {
  const chosen = mode === "correios" ? correios : null;
  return {
    mode,
    serviceCode: chosen?.serviceCode ?? null,
    serviceName: chosen?.serviceName ?? null,
    weightKg: chosen?.size.weightKg ?? null,
    widthCm: chosen?.size.widthCm ?? null,
    heightCm: chosen?.size.heightCm ?? null,
    lengthCm: chosen?.size.lengthCm ?? null,
  };
}

/** Pedido reaberto: volta o tipo de frete que estava (pedido antigo com frete vira "Frete com valor"). */
export function restoreShipping(details: OrderShippingDetails | null | undefined, shipping: number): { mode: ShippingMode; correios: CorreiosChoice | null } {
  const mode = details?.mode ?? (shipping > 0 ? "manual" : "none");
  const size = details && details.weightKg && details.widthCm && details.heightCm && details.lengthCm
    ? { weightKg: details.weightKg, widthCm: details.widthCm, heightCm: details.heightCm, lengthCm: details.lengthCm }
    : null;
  const correios = mode === "correios" && details?.serviceCode && size
    ? { serviceCode: details.serviceCode, serviceName: details.serviceName ?? details.serviceCode, size }
    : null;
  return { mode, correios };
}
