import { Wallet } from "lucide-react";

/** Aviso sobre a conta financeira usada nos recebimentos. */
export function ReceivableAccountHint({ hasAccounts }: { hasAccounts: boolean }) {
  return (
    <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
      <div className="flex items-start gap-3">
        <Wallet className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />

        <div>
          <p className="text-sm font-semibold text-blue-900">Conta financeira</p>
          <p className="mt-1 text-sm leading-5 text-blue-700">
            Ao registrar um recebimento, informe o valor recebido e a conta financeira.
          </p>

          {!hasAccounts && (
            <p className="mt-2 text-xs font-medium text-red-600">
              Cadastre uma conta financeira antes de registrar um recebimento.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
