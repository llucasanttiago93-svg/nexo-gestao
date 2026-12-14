import { getTenantScope } from "@/features/organization/services/organization.service";
import { getAccountFormError, getTransferError } from "@/features/finance/finance.accounts.rules";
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
  const initialBalance = input.initialBalance ?? 0;
  const error = getAccountFormError({ name: input.name, initialBalance });
  if (error) throw new Error(error);

  return insertFinanceAccount(await getTenantScope(), { ...input, name: input.name.trim(), initialBalance });
}

export async function updateFinanceAccount(
  accountId: string,
  input: UpdateFinanceAccountInput,
): Promise<FinanceAccount> {
  const error = getAccountFormError({ name: input.name, initialBalance: 0 });
  if (error) throw new Error(error);

  return updateFinanceAccountById(await getTenantScope(), accountId, input);
}

export function getOrCreateDefaultFinanceAccount(): Promise<string> {
  return callGetOrCreateDefaultAccount();
}

export function transferBetweenFinanceAccounts(input: TransferFinanceAccountInput) {
  const error = getTransferError(input);
  if (error) return Promise.reject(new Error(error));

  return callTransferBetweenAccounts(input);
}
