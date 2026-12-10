import { buildFinancePage } from "@/features/finance/finance.rules";
import { getTenantScope } from "@/features/organization/services/organization.service";
import {
  callCreateReceivableFromOrder,
  callPayReceivableInstallment,
  findReceivableById,
  findReceivableInstallments,
  findReceivablesPage,
} from "@/features/finance/repositories/receivables.repository";

import type {
  AccountReceivable,
  ReceivableInstallment,
} from "@/features/finance/finance.types";
import type {
  CreateReceivableFromOrderInput,
  FinanceListParams,
  PayInstallmentInput,
} from "@/features/finance/finance.inputs";

const DEFAULT_PAGE_SIZE = 10;

export async function getAccountsReceivable(params: FinanceListParams = {}) {
  const scope = await getTenantScope();
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? DEFAULT_PAGE_SIZE;
  const from = (page - 1) * pageSize;

  const { receivables, total } = await findReceivablesPage(scope, {
    search: params.search?.trim(),
    status: params.status,
    from,
    to: from + pageSize - 1,
  });

  return { receivables, ...buildFinancePage(total, page, pageSize) };
}

export async function getAccountReceivable(receivableId: string): Promise<AccountReceivable> {
  return findReceivableById(await getTenantScope(), receivableId);
}

export async function getReceivableInstallments(
  receivableId: string,
): Promise<ReceivableInstallment[]> {
  return findReceivableInstallments(await getTenantScope(), receivableId);
}

export function createReceivableFromOrder(input: CreateReceivableFromOrderInput): Promise<string> {
  return callCreateReceivableFromOrder(input);
}

export function payReceivableInstallment(input: PayInstallmentInput) {
  return callPayReceivableInstallment(input);
}
