import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { ReconciliationList } from "@/features/finance/components/reconciliation/ReconciliationList";
import { ReconciliationSummaryPanel } from "@/features/finance/components/reconciliation/ReconciliationSummaryPanel";

import type { BankReconciliationState } from "@/features/finance/hooks/useBankReconciliation";

interface ReconciliationResultProps {
  state: BankReconciliationState;
  systemBalance: number | null;
}

/** Passo 2: a lista conferida e o resumo, depois de escolher conta e arquivo. */
export function ReconciliationResult({ state, systemBalance }: ReconciliationResultProps) {
  if (state.error) {
    return <ErrorPanel title="Não foi possível conferir o extrato" error={state.error} onRetry={() => void state.refetch()} />;
  }

  if (state.isLoading) return <p className="text-sm text-slate-500">Conferindo com o caixa...</p>;

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
      <ReconciliationList lines={state.lines} skipped={state.skipped} onToggle={state.toggle} />
      <ReconciliationSummaryPanel
        summary={state.summary}
        bankBalance={state.statement?.bankBalance ?? null}
        systemBalance={systemBalance}
        toRecordCount={state.toRecordCount}
        isRecording={state.isRecording}
        result={state.result}
        onRecord={state.record}
      />
    </div>
  );
}
