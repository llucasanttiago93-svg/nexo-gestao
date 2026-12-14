import { getLocalToday } from "@/utils/date-range";
import { buildFinancePage } from "@/features/finance/finance.rules";
import { getTenantScope } from "@/features/organization/services/organization.service";
import {
  callCreatePayable,
  callPayPayableInstallment,
  findPayableById,
  findPayableInstallments,
  findPayablesPage,
} from "@/features/finance/repositories/payables.repository";

import type {
  AccountPayable,
  PayableInstallment,
} from "@/features/finance/finance.types";
import type {
  CreatePayableInput,
  FinanceListParams,
  PayInstallmentInput,
} from "@/features/finance/finance.inputs";

const DEFAULT_PAGE_SIZE = 10;

export async function getAccountsPayable(params: FinanceListParams = {}) {
  const scope = await getTenantScope();
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? DEFAULT_PAGE_SIZE;
  const from = (page - 1) * pageSize;

  const { payables, total } = await findPayablesPage(scope, {
    search: params.search?.trim(),
    status: params.status,
    today: getLocalToday(),
    startDate: params.startDate || undefined,
    endDate: params.endDate || undefined,
    from,
    to: from + pageSize - 1,
  });

  return { payables, ...buildFinancePage(total, page, pageSize) };
}

export async function getAccountPayable(payableId: string): Promise<AccountPayable> {
  return findPayableById(await getTenantScope(), payableId);
}

export async function getPayableInstallments(payableId: string): Promise<PayableInstallment[]> {
  return findPayableInstallments(await getTenantScope(), payableId);
}

export function createPayable(input: CreatePayableInput): Promise<string> {
  return callCreatePayable(input);
}

export function payPayableInstallment(input: PayInstallmentInput) {
  return callPayPayableInstallment(input);
}
