import type { ShippingMode } from "@/features/orders/orders.types";

/** Situação do pedido ao finalizar a venda no caixa. "Em aberto" não entra: para isso existe "Deixar em aberto". */
export type FinishStatus = "completed" | "processing" | "shipped";

export const FINISH_STATUS_OPTIONS: { value: FinishStatus; label: string; hint: string }[] = [
  { value: "completed", label: "Concluído", hint: "O cliente já levou os produtos." },
  { value: "processing", label: "Em processamento", hint: "Ainda vai separar, embalar ou entregar." },
  { value: "shipped", label: "Enviado", hint: "Já saiu para entrega." },
];

/** Já vem marcada: com entrega (frete, Correios ou motoboy) fica "Em processamento"; sem entrega, "Concluído". */
export function defaultFinishStatus(mode: ShippingMode, shipping: number): FinishStatus {
  return mode !== "none" || shipping > 0 ? "processing" : "completed";
}
