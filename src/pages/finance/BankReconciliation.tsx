import { Link } from "react-router-dom";

import { ReconciliationResult } from "@/features/finance/components/reconciliation/ReconciliationResult";
import { StatementUpload } from "@/features/finance/components/reconciliation/StatementUpload";
import { useFinanceAccountsQuery } from "@/features/finance/hooks/accounts.queries";
import { useBankReconciliation } from "@/features/finance/hooks/useBankReconciliation";

export function BankReconciliation() {
  const accounts = useFinanceAccountsQuery();
  const state = useBankReconciliation();
  const account = accounts.data?.find((item) => item.id === state.accountId);
  const ready = Boolean(state.accountId) && state.statement !== null;

  return (
    <div className="space-y-6">
      <div>
        <Link to="/finance" className="text-sm text-slate-500 hover:text-slate-800">← Voltar ao financeiro</Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-gray-900">Conferir extrato do banco</h1>
        <p className="mt-1 text-sm text-gray-500">
          Envie o extrato do banco e veja o que já está no caixa e o que ainda falta lançar.
        </p>
      </div>

      <StatementUpload
        accounts={accounts.data ?? []}
        accountId={state.accountId}
        fileName={state.fileName}
        fileError={state.fileError}
        onAccountChange={state.setAccountId}
        onFile={(file) => void state.loadFile(file)}
      />

      {!ready && (
        <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
          Escolha a conta e envie o arquivo do extrato para começar a conferência.
        </p>
      )}

      {ready && (
        <ReconciliationResult state={state} systemBalance={account?.currentBalance ?? null} />
      )}
    </div>
  );
}
