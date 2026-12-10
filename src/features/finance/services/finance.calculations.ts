import {
  getOutstanding,
  isPendingStatus,
  type InstallmentBalance,
} from "@/features/finance/finance.rules";

import type { MovementTotalRow } from "@/features/finance/repositories/cash.repository";
import type { CashFlowPoint } from "@/features/finance/finance.types";

interface IncomeExpense {
  income: number;
  expense: number;
}

function addMovement(totals: IncomeExpense, movement: MovementTotalRow) {
  const amount = Number(movement.amount);

  if (movement.type === "income") totals.income += amount;
  if (movement.type === "expense") totals.expense += amount;
}

/** Soma entradas e saídas, ignorando transferências entre contas. */
export function sumMovements(movements: MovementTotalRow[]): IncomeExpense {
  const totals = { income: 0, expense: 0 };

  movements
    .filter((movement) => !movement.transfer_id)
    .forEach((movement) => addMovement(totals, movement));

  return totals;
}

/** Valor em aberto total e quanto dele está vencido. */
export function summarizeInstallments(installments: InstallmentBalance[]) {
  let pending = 0;
  let overdue = 0;

  for (const installment of installments) {
    const outstanding = getOutstanding(installment);

    if (isPendingStatus(installment.status)) pending += outstanding;
    if (installment.status === "overdue") overdue += outstanding;
  }

  return { pending, overdue };
}

/** Agrupa as movimentações por mês (AAAA-MM), ignorando transferências. */
export function groupCashFlowByMonth(movements: MovementTotalRow[]): CashFlowPoint[] {
  const grouped = new Map<string, IncomeExpense>();

  for (const movement of movements) {
    if (movement.transfer_id) continue;

    const month = String(movement.movement_date).slice(0, 7);
    const current = grouped.get(month) ?? { income: 0, expense: 0 };

    addMovement(current, movement);
    grouped.set(month, current);
  }

  return Array.from(grouped.entries()).map(([month, values]) => ({
    date: `${month}-01`,
    income: values.income,
    expense: values.expense,
    balance: values.income - values.expense,
  }));
}
