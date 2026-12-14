import { useState } from "react";

import { getUsableCredit } from "@/features/finance/finance.credit.rules";
import { useAddCustomerCreditMutation, useApplyCustomerCreditMutation, useCustomerCreditQuery } from "@/features/finance/hooks/customer-credit.queries";
import { useCustomerBalanceQuery } from "@/features/finance/hooks/customer-balance.queries";
import { parseBrazilianDecimal } from "@/utils/decimal";
import { getErrorMessage } from "@/utils/errors";

/** Card "Crédito e fiado" do cliente: saldo, movimentos e as ações. */
export function useCustomerCreditCard(customerId: string) {
  const credit = useCustomerCreditQuery(customerId);
  const balance = useCustomerBalanceQuery(customerId);
  const apply = useApplyCustomerCreditMutation();
  const add = useAddCustomerCreditMutation();
  const [receiving, setReceiving] = useState(false);
  const [adding, setAdding] = useState(false);
  const [addText, setAddText] = useState("");
  const [addReason, setAddReason] = useState("");

  const creditBalance = credit.data?.balance ?? 0;
  const open = balance.data?.open ?? 0;
  const failed = apply.error ?? add.error;

  return {
    isLoading: credit.isLoading || balance.isLoading,
    loadError: credit.error ?? balance.error,
    retry: () => { void credit.refetch(); void balance.refetch(); },
    creditBalance, open, overdue: balance.data?.overdue ?? 0,
    movements: credit.data?.movements ?? [],
    usable: getUsableCredit(creditBalance, open),
    receiving, startReceiving: () => setReceiving(true), stopReceiving: () => setReceiving(false),
    applyCredit: () => apply.mutate({ customerId }),
    isApplying: apply.isPending,
    adding, toggleAdding: () => { add.reset(); setAdding((value) => !value); },
    addText, setAddText, addReason, setAddReason,
    submitAdd: () => add.mutate({ customerId, amount: parseBrazilianDecimal(addText), description: addReason },
      { onSuccess: () => { setAdding(false); setAddText(""); setAddReason(""); } }),
    isAdding: add.isPending,
    error: failed ? getErrorMessage(failed, "Não foi possível salvar.") : null,
  };
}
