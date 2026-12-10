/** "1 conta" ou "N contas". */
export function countLabel(count: number): string {
  return `${count} ${count === 1 ? "conta" : "contas"}`;
}

/** "1 parcela" ou "N parcelas". */
export function installmentCountLabel(count: number): string {
  return `${count} ${count === 1 ? "parcela" : "parcelas"}`;
}

/** Valor restante de uma parcela (nunca negativo). */
export function getInstallmentRemaining(installment: { amount: number; paidAmount: number }): number {
  return Math.max(Number(installment.amount) - Number(installment.paidAmount), 0);
}
