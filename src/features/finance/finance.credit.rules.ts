export type CreditKind = "overpayment" | "used" | "manual" | "return" | "cancel";

/** Um movimento do crédito do cliente: + entrou, - foi usado. */
export interface CreditMovement {
  id: string;
  amount: number;
  kind: CreditKind;
  description: string;
  createdAt: string;
}

export const CREDIT_KIND_LABELS: Record<CreditKind, string> = {
  overpayment: "Pagou a mais",
  used: "Usado",
  manual: "Lançado à mão",
  return: "Devolução",
  cancel: "Venda cancelada",
};

const cents = (value: number) => Math.round(value * 100) / 100;

/**
 * O que acontece com um pagamento: quita o que deve (da parcela mais antiga) e a sobra vira crédito.
 * Ex.: deve 50 e paga 70 -> abate 50, fica 20 de crédito.
 */
export function previewCustomerPayment(open: number, paid: number) {
  const applied = cents(Math.min(Math.max(open, 0), Math.max(paid, 0)));
  return { applied, credit: cents(Math.max(paid, 0) - applied), stillOpen: cents(Math.max(open, 0) - applied) };
}

export function getReceivePaymentError(amount: number, accountId: string): string | null {
  if (!Number.isFinite(amount) || amount <= 0) return "Digite o valor que o cliente pagou.";
  if (!accountId) return "Escolha em qual conta o dinheiro entrou.";
  return null;
}

/** Quanto do crédito dá para usar agora (o menor entre o crédito e o que ele deve). */
export function getUsableCredit(credit: number, open: number): number {
  return cents(Math.max(Math.min(credit, open), 0));
}
