import { Loader2 } from "lucide-react";

import { useSettings } from "@/features/settings/hooks/useSettings";
import { parseBrazilianDecimal } from "@/utils/decimal";

import type { ReceivablePayment } from "@/features/finance/hooks/useReceivablePayment";
import type { FinanceAccount, ReceivableInstallment } from "@/features/finance/finance.types";

const FIELD =
  "mt-1 h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-900 outline-none transition focus:border-gray-400 focus:ring-2 focus:ring-gray-200";

interface ReceivablePaymentFormProps {
  installment: ReceivableInstallment;
  remaining: number;
  accounts: FinanceAccount[];
  payment: ReceivablePayment;
  isPaying: boolean;
}

export function ReceivablePaymentForm({
  installment,
  remaining,
  accounts,
  payment,
  isPaying,
}: ReceivablePaymentFormProps) {
  const { formatCurrency } = useSettings();
  const remainingAfter = Math.max(remaining - (parseBrazilianDecimal(payment.amount) || 0), 0);

  return (
    <div className="w-full rounded-xl border border-gray-200 bg-gray-50 p-4 sm:min-w-[360px] sm:max-w-md lg:w-[420px]">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="text-xs font-medium text-gray-600">Valor a receber</label>
          <input
            type="text"
            inputMode="decimal"
            value={payment.amount}
            onChange={(event) => payment.setAmount(event.target.value)}
            className={FIELD}
            placeholder="0,00"
          />
        </div>

        <div>
          <label className="text-xs font-medium text-gray-600">Conta financeira</label>
          <select
            value={payment.accountId}
            onChange={(event) => payment.setAccountId(event.target.value)}
            className={FIELD}
          >
            <option value="">Selecione</option>
            {accounts
              .filter((account) => account.isActive)
              .map((account) => (
                <option key={account.id} value={account.id}>
                  {account.name}
                </option>
              ))}
          </select>
        </div>
      </div>

      {payment.error && <p className="mt-2 text-xs font-medium text-red-600">{payment.error}</p>}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500">
        <span>
          Restante após recebimento:{" "}
          <strong className="font-semibold text-gray-900">{formatCurrency(remainingAfter)}</strong>
        </span>
        <span>Limite: {formatCurrency(remaining)}</span>
      </div>

      <div className="mt-4 flex justify-end gap-2">
        <button
          type="button"
          disabled={isPaying}
          onClick={payment.cancel}
          className="inline-flex h-10 items-center justify-center rounded-lg border border-gray-200 bg-white px-4 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Cancelar
        </button>

        <button
          type="button"
          disabled={isPaying || !payment.accountId || !payment.amount.trim()}
          onClick={() => payment.confirm(installment)}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 text-sm font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPaying ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Recebendo...
            </>
          ) : (
            "Confirmar recebimento"
          )}
        </button>
      </div>
    </div>
  );
}
