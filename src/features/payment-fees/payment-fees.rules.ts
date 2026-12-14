import type { PaymentFee } from "@/features/payment-fees/payment-fees.types";

const round = (value: number) => Math.round(value * 100) / 100;

/** Taxa de uma parte da venda; sem taxa cadastrada para a forma, zero. */
export function estimateFee(amount: number, fee: PaymentFee | undefined): number {
  if (!fee || amount <= 0) return 0;
  return round((amount * fee.percent) / 100 + fee.fixed);
}

/** Soma das taxas das partes da venda (cada parte: forma + valor). */
export function estimateFees(parts: { method: string; amount: number }[], fees: PaymentFee[]): number {
  const byMethod = new Map(fees.map((fee) => [fee.method, fee]));
  return round(parts.reduce((sum, part) => sum + estimateFee(part.amount, byMethod.get(part.method)), 0));
}

/** O que está errado na taxa digitada, ou null. */
export function getFeeProblem(fee: PaymentFee): string | null {
  if (!Number.isFinite(fee.percent) || fee.percent < 0 || fee.percent > 50) return "A taxa em % fica entre 0 e 50.";
  if (!Number.isFinite(fee.fixed) || fee.fixed < 0 || fee.fixed > 100) return "A taxa fixa fica entre R$ 0 e R$ 100.";
  return null;
}
