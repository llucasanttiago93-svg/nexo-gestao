/**
 * Regras financeiras puras (sem banco e sem React), usadas por mappers e services.
 */

type Numeric = number | string;

export interface InstallmentBalance {
  amount: Numeric;
  paid_amount: Numeric;
  status: string;
  due_date: string;
}

/** Parcelas que ainda podem receber pagamento. */
export const PENDING_STATUSES = ["open", "partially_paid", "overdue"];

export function isPendingStatus(status: string): boolean {
  return PENDING_STATUSES.includes(status);
}

/** Valor ainda em aberto de uma parcela (nunca negativo). */
export function getOutstanding(installment: InstallmentBalance): number {
  return Math.max(Number(installment.amount) - Number(installment.paid_amount), 0);
}

/**
 * Próximo vencimento: a parcela pendente mais antiga; se todas estão quitadas,
 * o vencimento mais recente; sem parcelas, `null`.
 */
export function resolveNextDueDate(
  installments: InstallmentBalance[],
): string | null {
  const byDueDate = (a: InstallmentBalance, b: InstallmentBalance) =>
    String(a.due_date).localeCompare(String(b.due_date));

  const pending = installments
    .filter(
      (installment) =>
        isPendingStatus(installment.status) &&
        Number(installment.paid_amount) < Number(installment.amount),
    )
    .sort(byDueDate);

  if (pending.length > 0) {
    return pending[0].due_date;
  }

  if (installments.length === 0) {
    return null;
  }

  return [...installments].sort((a, b) => byDueDate(b, a))[0].due_date;
}

/** Paginação do financeiro (sem mínimo de uma página, como no comportamento original). */
export function buildFinancePage(total: number, page: number, pageSize: number) {
  return {
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}
