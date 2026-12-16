import type { PosTab } from "@/features/pos/pos.types";

/** O que o botão principal do caixa faz agora. */
export type PosNextAction = "go_to_payment" | "continue_to_method" | "choose_method" | "finish";

/** Passo a passo da venda: produto/cliente → entrega → forma de pagamento → finalizar. */
export function getNextAction(state: { tab: PosTab; paymentStep: "delivery" | "method"; methodChosen: boolean }): PosNextAction {
  if (state.tab !== "payment") return "go_to_payment";
  if (state.paymentStep === "delivery") return "continue_to_method";
  return state.methodChosen ? "finish" : "choose_method";
}

export const NEXT_ACTION_LABELS: Record<PosNextAction, string> = {
  go_to_payment: "Ir para pagamento",
  continue_to_method: "Continuar",
  choose_method: "Escolha como paga",
  finish: "Finalizar venda (F9)",
};
