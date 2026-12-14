import type { RefundMethod } from "@/features/returns/returns.types";

export const REFUND_OPTIONS: { value: RefundMethod; title: string; text: string }[] = [
  { value: "none", title: "Troca", text: "Não devolve dinheiro: o cliente leva outro produto. Faça a venda nova e dê o valor como desconto." },
  { value: "cash", title: "Devolver em dinheiro", text: "Sai da gaveta do caixa (se o caixa estiver aberto) e do saldo da conta." },
  { value: "pix", title: "Devolver por Pix", text: "Sai do saldo da conta. Faça o Pix para o cliente no app do banco." },
  { value: "card", title: "Estornar no cartão", text: "Sai do saldo da conta. Peça o estorno na maquininha." },
];

export const REFUND_LABELS: Record<RefundMethod, string> = {
  none: "Troca (sem devolver dinheiro)",
  cash: "Dinheiro devolvido",
  pix: "Devolvido por Pix",
  card: "Estornado no cartão",
  other: "Devolvido",
};
