import { buildFinancePage } from "@/features/finance/finance.rules";
import { getTenantScope } from "@/features/organization/services/organization.service";
import { findActiveAccountBalances } from "@/features/finance/repositories/accounts.repository";
import {
  findCashMovementsPage,
  findCompletedMovements,
  findInstallmentBalances,
} from "@/features/finance/repositories/cash.repository";
import {
  groupCashFlowByMonth,
  sumMovements,
  summarizeInstallments,
} from "@/features/finance/services/finance.calculations";

import type {
  CashFlowPoint,
  FinanceSummary,
} from "@/features/finance/finance.types";
import type {
  CashMovementListParams,
} from "@/features/finance/finance.inputs";

const DEFAULT_PAGE_SIZE = 10;

export async function getCashMovements(params: CashMovementListParams = {}) {
  const scope = await getTenantScope();
  const { page = 1, pageSize = DEFAULT_PAGE_SIZE, ...filters } = params;
  const from = (page - 1) * pageSize;

  const { movements, total } = await findCashMovementsPage(scope, {
    ...filters,
    from,
    to: from + pageSize - 1,
  });

  return { movements, ...buildFinancePage(total, page, pageSize) };
}

/** Totais do painel financeiro: caixa, a receber, a pagar e saldo das contas. */
export async function getFinanceSummary(): Promise<FinanceSummary> {
  const scope = await getTenantScope();

  const [movements, receivables, payables, balances] = await Promise.all([
    findCompletedMovements(scope),
    findInstallmentBalances(scope, "accounts_receivable"),
    findInstallmentBalances(scope, "accounts_payable"),
    findActiveAccountBalances(scope),
  ]);

  const cash = sumMovements(movements);
  const receivable = summarizeInstallments(receivables);
  const payable = summarizeInstallments(payables);

  return {
    totalIncome: cash.income,
    totalExpense: cash.expense,
    balance: cash.income - cash.expense,
    totalReceivable: receivable.pending,
    totalPayable: payable.pending,
    overdueReceivable: receivable.overdue,
    overduePayable: payable.overdue,
    accountBalance: balances.reduce((total, balance) => total + balance, 0),
  };
}

export async function getCashFlow(startDate: string, endDate: string): Promise<CashFlowPoint[]> {
  const movements = await findCompletedMovements(await getTenantScope(), {
    startDate,
    endDate,
  });

  return groupCashFlowByMonth(movements);
}
