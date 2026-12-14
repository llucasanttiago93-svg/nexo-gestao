import { useState } from "react";

import { useTransferFinanceAccountMutation } from "@/features/finance/hooks/accounts.mutations";
import { getTransferError, parseMoneyInput } from "@/features/finance/finance.accounts.rules";
import { getErrorMessage } from "@/utils/errors";

/** Passar dinheiro de uma conta para outra (ex.: depositar o dinheiro do caixa no banco). */
export function useAccountTransfer() {
  const mutation = useTransferFinanceAccountMutation();
  const [open, setOpen] = useState(false);
  const [sourceAccountId, setSource] = useState("");
  const [destinationAccountId, setDestination] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  function start() {
    mutation.reset();
    setSource("");
    setDestination("");
    setAmount("");
    setDescription("");
    setValidationError(null);
    setOpen(true);
  }

  function submit() {
    const input = { sourceAccountId, destinationAccountId, amount: parseMoneyInput(amount), description: description.trim() || undefined };
    const error = getTransferError(input);
    setValidationError(error);
    if (error) return;

    mutation.mutate(input, { onSuccess: () => setOpen(false) });
  }

  return {
    open,
    start,
    close: () => setOpen(false),
    sourceAccountId,
    setSource,
    destinationAccountId,
    setDestination,
    amount,
    setAmount,
    description,
    setDescription,
    submit,
    isSaving: mutation.isPending,
    errorMessage: validationError ?? (mutation.isError ? getErrorMessage(mutation.error, "Não foi possível transferir.") : null),
  };
}

export type AccountTransfer = ReturnType<typeof useAccountTransfer>;
