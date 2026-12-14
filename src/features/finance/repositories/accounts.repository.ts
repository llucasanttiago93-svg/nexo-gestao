import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";

import {
  mapFinanceAccount,
  type FinanceAccountRow,
} from "@/features/finance/repositories/finance.mapper";

import type {
  FinanceAccount,
} from "@/features/finance/finance.types";
import type {
  CreateFinanceAccountInput,
  TransferFinanceAccountInput,
  UpdateFinanceAccountInput,
} from "@/features/finance/finance.inputs";
import type { TenantScope } from "@/features/organization/organization.types";

export async function findFinanceAccounts(scope: TenantScope): Promise<FinanceAccount[]> {
  const { data, error } = await supabase
    .from("finance_accounts")
    .select("*")
    .eq("organization_id", scope.organizationId)
    .order("is_active", { ascending: false })
    .order("name", { ascending: true });

  if (error) throw error;

  return ((data ?? []) as FinanceAccountRow[]).map(mapFinanceAccount);
}

export async function findFinanceAccountById(
  scope: TenantScope,
  accountId: string,
): Promise<FinanceAccount> {
  const { data, error } = await supabase
    .from("finance_accounts")
    .select("*")
    .eq("id", accountId)
    .eq("organization_id", scope.organizationId)
    .single();

  if (error) throw error;

  return mapFinanceAccount(data as FinanceAccountRow);
}

/** Conta nova começa com saldo atual igual ao saldo inicial. */
export async function insertFinanceAccount(
  scope: TenantScope,
  input: CreateFinanceAccountInput & { initialBalance: number },
): Promise<FinanceAccount> {
  const { data, error } = await supabase
    .from("finance_accounts")
    .insert({
      user_id: scope.userId,
      organization_id: scope.organizationId,
      name: input.name.trim(),
      type: input.type,
      bank_name: input.bankName || null,
      account_number: input.accountNumber || null,
      initial_balance: input.initialBalance,
      current_balance: input.initialBalance,
    })
    .select("*")
    .single();

  if (error) throw error;

  return mapFinanceAccount(data as FinanceAccountRow);
}

export async function updateFinanceAccountById(
  scope: TenantScope,
  accountId: string,
  input: UpdateFinanceAccountInput,
): Promise<FinanceAccount> {
  const { data, error } = await supabase
    .from("finance_accounts")
    .update({
      name: input.name.trim(),
      type: input.type,
      bank_name: input.bankName || null,
      account_number: input.accountNumber || null,
      is_active: input.isActive ?? true,
      updated_at: new Date().toISOString(),
    })
    .eq("id", accountId)
    .eq("organization_id", scope.organizationId)
    .select("*")
    .single();

  if (error) throw error;

  return mapFinanceAccount(data as FinanceAccountRow);
}

export async function findActiveAccountBalances(scope: TenantScope): Promise<number[]> {
  const { data, error } = await supabase
    .from("finance_accounts")
    .select("current_balance")
    .eq("organization_id", scope.organizationId)
    .eq("is_active", true);

  if (error) throw error;

  return (data ?? []).map((account) => Number(account.current_balance));
}

export async function callGetOrCreateDefaultAccount(): Promise<string> {
  const { data, error } = await supabase.rpc("get_or_create_default_finance_account");

  if (error) throw error;

  return data;
}

/** Função do banco que gera a saída na origem e a entrada no destino. */
export async function callTransferBetweenAccounts(input: TransferFinanceAccountInput) {
  const { data, error } = await supabase.rpc("transfer_between_finance_accounts", {
    p_source_account_id: input.sourceAccountId,
    p_destination_account_id: input.destinationAccountId,
    p_amount: input.amount,
    p_description: input.description ?? null,
  });

  throwIfError(error, "Não foi possível transferir entre as contas");

  return data;
}
