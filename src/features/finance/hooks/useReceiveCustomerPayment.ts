import { useState } from "react";

import { previewCustomerPayment } from "@/features/finance/finance.credit.rules";
import { useFinanceAccountsQuery } from "@/features/finance/hooks/accounts.queries";
import { useReceiveCustomerPaymentMutation } from "@/features/finance/hooks/customer-credit.queries";
import { parseBrazilianDecimal } from "@/utils/decimal";
import { getErrorMessage } from "@/utils/errors";

/** Janela "Receber do cliente": valor, conta e forma; mostra o que quita e o que vira crédito. */
export function useReceiveCustomerPayment(customerId: string, open: number) {
  const accounts = (useFinanceAccountsQuery().data ?? []).filter((account) => account.isActive);
  const mutation = useReceiveCustomerPaymentMutation();
  const [amountText, setAmountText] = useState("");
  const [chosenAccount, setAccountId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const amount = parseBrazilianDecimal(amountText);
  const accountId = chosenAccount || accounts[0]?.id || "";

  return {
    accounts, accountId, setAccountId,
    amountText, setAmountText,
    paymentMethod, setPaymentMethod,
    fillOpen: () => setAmountText(open.toLocaleString("pt-BR", { minimumFractionDigits: 2 })),
    preview: amount > 0 ? previewCustomerPayment(open, amount) : null,
    submit: () => mutation.mutate({ customerId, amount, accountId, paymentMethod }),
    isSaving: mutation.isPending,
    result: mutation.data ?? null,
    error: mutation.error ? getErrorMessage(mutation.error, "Não foi possível registrar o pagamento.") : null,
    reset: () => { mutation.reset(); setAmountText(""); },
  };
}
