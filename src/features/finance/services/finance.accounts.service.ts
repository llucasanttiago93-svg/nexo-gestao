import { getTenantScope } from "@/features/organization/services/organization.service";
import {
  callGetOrCreateDefaultAccount,
  callTransferBetweenAccounts,
  findFinanceAccountById,
  findFinanceAccounts,
  insertFinanceAccount,
  updateFinanceAccountById,
} from "@/features/finance/repositories/accounts.repository";

import type {
  FinanceAccount,
} from "@/features/finance/finance.types";
import type {
  CreateFinanceAccountInput,
  TransferFinanceAccountInput,
  UpdateFinanceAccountInput,
} from "@/features/finance/finance.inputs";

export async function getFinanceAccounts(): Promise<FinanceAccount[]> {
  return findFinanceAccounts(await getTenantScope());
}

export async function getFinanceAccount(accountId: string): Promise<FinanceAccount> {
  return findFinanceAccountById(await getTenantScope(), accountId);
}

export async function createFinanceAccount(
  input: CreateFinanceAccountInput,
): Promise<FinanceAccount> {
  return insertFinanceAccount(await getTenantScope(), {
    ...input,
    initialBalance: input.initialBalance ?? 0,
  });
}

export async function updateFinanceAccount(
  accountId: string,
  input: UpdateFinanceAccountInput,
): Promise<FinanceAccount> {
  return updateFinanceAccountById(await getTenantScope(), accountId, input);
}

export function getOrCreateDefaultFinanceAccount(): Promise<string> {
  return callGetOrCreateDefaultAccount();
}

export function transferBetweenFinanceAccounts(input: TransferFinanceAccountInput) {
  return callTransferBetweenAccounts(input);
}
