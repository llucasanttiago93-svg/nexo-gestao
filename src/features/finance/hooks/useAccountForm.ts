import { useState } from "react";

import {
  useCreateFinanceAccountMutation,
  useUpdateFinanceAccountMutation,
} from "@/features/finance/hooks/accounts.mutations";
import { getAccountFormError, parseMoneyInput } from "@/features/finance/finance.accounts.rules";
import { getErrorMessage } from "@/utils/errors";

import type { FinanceAccount, FinanceAccountType } from "@/features/finance/finance.types";

interface Fields {
  name: string;
  type: FinanceAccountType;
  bankName: string;
  initialBalance: string;
  isActive: boolean;
}

const EMPTY: Fields = { name: "", type: "bank", bankName: "", initialBalance: "", isActive: true };

/** Cadastrar ou editar um caixa, banco, conta digital ou cartão. */
export function useAccountForm() {
  const create = useCreateFinanceAccountMutation();
  const update = useUpdateFinanceAccountMutation();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<FinanceAccount | null>(null);
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [validationError, setValidationError] = useState<string | null>(null);
  const mutation = editing ? update : create;

  function show(account: FinanceAccount | null) {
    create.reset();
    update.reset();
    setEditing(account);
    setFields(account
      ? { name: account.name, type: account.type, bankName: account.bankName ?? "", initialBalance: "", isActive: account.isActive }
      : EMPTY);
    setValidationError(null);
    setOpen(true);
  }

  function submit() {
    const initialBalance = editing ? 0 : parseMoneyInput(fields.initialBalance);
    const error = getAccountFormError({ name: fields.name, initialBalance });
    setValidationError(error);
    if (error) return;

    const base = { name: fields.name.trim(), type: fields.type, bankName: fields.bankName.trim() || null };
    const close = { onSuccess: () => setOpen(false) };
    if (editing) update.mutate({ accountId: editing.id, input: { ...base, isActive: fields.isActive } }, close);
    else create.mutate({ ...base, initialBalance }, close);
  }

  return {
    open,
    editing,
    fields,
    change: (changes: Partial<Fields>) => setFields((current) => ({ ...current, ...changes })),
    startCreate: () => show(null),
    startEdit: (account: FinanceAccount) => show(account),
    close: () => setOpen(false),
    submit,
    isSaving: mutation.isPending,
    errorMessage: validationError ?? (mutation.isError ? getErrorMessage(mutation.error, "Não foi possível salvar a conta.") : null),
  };
}

export type AccountForm = ReturnType<typeof useAccountForm>;
