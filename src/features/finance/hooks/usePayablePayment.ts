import { useState } from "react";

import { getInstallmentRemaining } from "@/features/finance/finance.format";

import type { FinanceAccount, PayableInstallment } from "@/features/finance/finance.types";

interface UsePayablePaymentParams {
  installments: PayableInstallment[];
  accounts: FinanceAccount[];
  onPay: (installment: PayableInstallment, accountId: string, amount: number) => void;
}

/** Estado do formulário "Registrar pagamento" nos detalhes de uma conta a pagar. */
export function usePayablePayment({ installments, accounts, onPay }: UsePayablePaymentParams) {
  const [installmentId, setInstallmentId] = useState<string | null>(null);
  const [accountId, setAccountId] = useState("");
  const [amount, setAmount] = useState("");

  // A parcela é lida da lista atual, então o formulário some sozinho quando ela é quitada.
  const installment = installments.find(
    (item) => item.id === installmentId && getInstallmentRemaining(item) > 0 && item.status !== "cancelled",
  );

  function open(target: PayableInstallment) {
    const defaultAccount = accounts.find((account) => account.isActive);
    setInstallmentId(target.id);
    setAccountId(target.financialAccountId ?? defaultAccount?.id ?? "");
    setAmount(getInstallmentRemaining(target).toFixed(2));
  }

  function close() {
    setInstallmentId(null);
    setAccountId("");
    setAmount("");
  }

  function confirm() {
    const value = Number(amount);
    if (!installment || !accountId || !Number.isFinite(value) || value <= 0) return;
    if (value > getInstallmentRemaining(installment)) return;
    onPay(installment, accountId, value);
  }

  return { installment, accountId, setAccountId, amount, setAmount, open, close, confirm };
}

export type PayablePayment = ReturnType<typeof usePayablePayment>;
