import { useState } from "react";

import { getInstallmentRemaining } from "@/features/finance/finance.format";
import { parseBrazilianDecimal, toBrazilianDecimalInput } from "@/utils/decimal";

import type { FinanceAccount, ReceivableInstallment } from "@/features/finance/finance.types";

interface UseReceivablePaymentParams {
  installments: ReceivableInstallment[];
  accounts: FinanceAccount[];
  onPay: (installment: ReceivableInstallment, accountId: string, amount: number) => void;
}

function firstActiveAccountId(accounts: FinanceAccount[]): string {
  return accounts.find((account) => account.isActive)?.id || "";
}

/** Muda sempre que parcelas ou contas mudam de fato (ex.: depois de um recebimento). */
function buildSyncKey(installments: ReceivableInstallment[], accounts: FinanceAccount[]): string {
  const installmentKey = installments.map((item) => `${item.id}:${item.amount}:${item.paidAmount}`).join("|");
  const accountKey = accounts.map((account) => `${account.id}:${account.isActive}`).join("|");
  return `${installmentKey}#${accountKey}`;
}

function validatePayment(accountId: string, amount: number, remaining: number): string {
  if (!accountId) return "Selecione a conta financeira.";
  if (!Number.isFinite(amount) || amount <= 0) return "Informe um valor maior que zero.";
  if (amount > remaining) return "O valor não pode ser maior que o restante da parcela.";
  return "";
}

/** Estado do formulário de recebimento de uma parcela, dentro dos detalhes da conta a receber. */
export function useReceivablePayment({ installments, accounts, onPay }: UseReceivablePaymentParams) {
  const [payingId, setPayingId] = useState<string | null>(null);
  const [amount, setAmount] = useState("");
  const [accountId, setAccountId] = useState("");
  const [error, setError] = useState("");

  function reset() {
    setPayingId(null);
    setAmount("");
    setAccountId("");
    setError("");
  }

  // Quando as parcelas são recarregadas, atualiza o valor sugerido (ou fecha o formulário se quitou).
  const syncKey = buildSyncKey(installments, accounts);
  const [lastSyncKey, setLastSyncKey] = useState(syncKey);
  if (syncKey !== lastSyncKey) {
    setLastSyncKey(syncKey);
    const installment = installments.find((item) => item.id === payingId);
    if (installment) {
      const remaining = getInstallmentRemaining(installment);
      if (remaining <= 0) reset();
      else {
        setAmount(toBrazilianDecimalInput(remaining));
        setAccountId(accountId || firstActiveAccountId(accounts));
      }
    }
  }

  function open(installment: ReceivableInstallment) {
    setPayingId(installment.id);
    setError("");
    setAmount(toBrazilianDecimalInput(getInstallmentRemaining(installment)));
    setAccountId(firstActiveAccountId(accounts));
  }

  function confirm(installment: ReceivableInstallment) {
    const value = parseBrazilianDecimal(amount);
    const message = validatePayment(accountId, value, getInstallmentRemaining(installment));
    setError(message);
    if (!message) onPay(installment, accountId, value);
  }

  return { payingId, amount, setAmount, accountId, setAccountId, error, open, cancel: reset, confirm };
}

export type ReceivablePayment = ReturnType<typeof useReceivablePayment>;
