import Button from "@/components/ui/Button";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { ReconciliationSummary } from "@/features/finance/finance.reconciliation.rules";

interface ReconciliationSummaryPanelProps {
  summary: ReconciliationSummary;
  bankBalance: number | null;
  systemBalance: number | null;
  toRecordCount: number;
  isRecording: boolean;
  result: { text: string; ok: boolean } | null;
  onRecord: () => void;
}

/** Resumo da conferência e o botão que lança no caixa o que falta. */
export function ReconciliationSummaryPanel(props: ReconciliationSummaryPanelProps) {
  const { summary, bankBalance, systemBalance, toRecordCount, isRecording, result, onRecord } = props;
  const { formatCurrency } = useSettings();

  return (
    <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:sticky lg:top-4">
      <h2 className="text-sm font-semibold text-slate-900">Resumo</h2>
      <dl className="space-y-1 text-sm text-slate-600">
        <div className="flex justify-between"><dt>Já estão no caixa</dt><dd>{summary.matched}</dd></div>
        <div className="flex justify-between"><dt>Faltam lançar</dt><dd>{summary.missing}</dd></div>
        <div className="flex justify-between"><dt>Entradas faltando</dt><dd className="text-green-700">{formatCurrency(summary.missingIncome)}</dd></div>
        <div className="flex justify-between"><dt>Saídas faltando</dt><dd className="text-red-700">{formatCurrency(summary.missingExpense)}</dd></div>
        {bankBalance !== null && (
          <div className="flex justify-between border-t border-slate-100 pt-1"><dt>Saldo no banco</dt><dd>{formatCurrency(bankBalance)}</dd></div>
        )}
        {systemBalance !== null && (
          <div className="flex justify-between"><dt>Saldo no sistema</dt><dd>{formatCurrency(systemBalance)}</dd></div>
        )}
      </dl>
      <p className="text-xs leading-5 text-slate-500">
        Um lançamento conta como "já está no caixa" quando o valor é igual e a data é até 3 dias diferente.
        Desmarque o que não quiser lançar.
      </p>
      {result && <p className={`text-sm ${result.ok ? "text-green-700" : "text-red-700"}`}>{result.text}</p>}
      <Button className="w-full" loading={isRecording} disabled={toRecordCount === 0 || isRecording} onClick={onRecord}>
        {`Lançar ${toRecordCount} no caixa`}
      </Button>
    </section>
  );
}
