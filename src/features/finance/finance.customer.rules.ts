import { getOutstanding, isPendingStatus, type InstallmentBalance } from "@/features/finance/finance.rules";

export interface CustomerBalance {
  /** Quanto o cliente ainda deve, somando todas as parcelas em aberto. */
  open: number;
  /** Parte do que está em aberto com vencimento já passado. */
  overdue: number;
  openInstallments: number;
}

/** Saldo do cliente nas contas a receber (vale o vencimento, mesmo que o status não tenha virado "vencida"). */
export function summarizeCustomerBalance(installments: InstallmentBalance[], today: string): CustomerBalance {
  const pending = installments.filter((installment) => isPendingStatus(installment.status) && getOutstanding(installment) > 0);
  const sum = (list: InstallmentBalance[]) =>
    Math.round(list.reduce((total, installment) => total + getOutstanding(installment), 0) * 100) / 100;

  return {
    open: sum(pending),
    overdue: sum(pending.filter((installment) => installment.due_date < today)),
    openInstallments: pending.length,
  };
}
