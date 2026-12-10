import { CreditCard } from "lucide-react";

import type { PayablePayment } from "@/features/finance/hooks/usePayablePayment";
import type { FinanceAccount } from "@/features/finance/finance.types";

const FIELD =
  "h-11 w-full rounded-lg border border-slate-200 bg-white text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
const LABEL = "mb-1.5 block text-sm font-medium text-slate-700";

interface PayablePaymentFormProps {
  payment: PayablePayment;
  accounts: FinanceAccount[];
  isPaying: boolean;
}

export function PayablePaymentForm({ payment, accounts, isPaying }: PayablePaymentFormProps) {
  return (
    <div className="border-t border-slate-200 bg-slate-50 px-6 py-5">
      <div className="mb-4">
        <h3 className="font-semibold text-slate-900">Registrar pagamento</h3>
        <p className="mt-1 text-sm text-slate-500">Informe a conta financeira e o valor pago.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className={LABEL}>Conta financeira</label>
          <div className="relative">
            <CreditCard
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <select
              value={payment.accountId}
              onChange={(event) => payment.setAccountId(event.target.value)}
              className={`${FIELD} pl-10 pr-3`}
            >
              <option value="">Selecione uma conta</option>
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

        <div>
          <label className={LABEL}>Valor do pagamento</label>
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={payment.amount}
            onChange={(event) => payment.setAmount(event.target.value)}
            className={`${FIELD} px-3`}
          />
        </div>
      </div>

      <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={payment.close}
          disabled={isPaying}
          className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          Cancelar
        </button>

        <button
          type="button"
          onClick={payment.confirm}
          disabled={isPaying || !payment.accountId || !payment.amount}
          className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPaying ? "Processando..." : "Confirmar pagamento"}
        </button>
      </div>
    </div>
  );
}
