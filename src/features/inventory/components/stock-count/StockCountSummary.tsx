import Button from "@/components/ui/Button";

interface StockCountSummaryProps {
  summary: { countedProducts: number; totalProducts: number; changedProducts: number; missingUnits: number; extraUnits: number };
  progress: number | null;
  result: { text: string; ok: boolean } | null;
  onApply: () => void;
  onClear: () => void;
}

/** Resumo da contagem e o botão que acerta o estoque. */
export function StockCountSummary({ summary, progress, result, onApply, onClear }: StockCountSummaryProps) {
  const busy = progress !== null;

  return (
    <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:sticky lg:top-4">
      <h2 className="text-sm font-semibold text-slate-900">Resumo</h2>
      <dl className="space-y-1 text-sm text-slate-600">
        <div className="flex justify-between"><dt>Produtos contados</dt><dd>{summary.countedProducts} de {summary.totalProducts}</dd></div>
        <div className="flex justify-between"><dt>Com diferença</dt><dd>{summary.changedProducts}</dd></div>
        <div className="flex justify-between"><dt>Unidades faltando</dt><dd className="text-red-700">{summary.missingUnits}</dd></div>
        <div className="flex justify-between"><dt>Unidades sobrando</dt><dd className="text-blue-700">{summary.extraUnits}</dd></div>
      </dl>
      <p className="text-xs leading-5 text-slate-500">
        Só os produtos contados com diferença são acertados. A contagem fica guardada neste aparelho até você acertar.
      </p>
      {result && <p className={`text-sm ${result.ok ? "text-green-700" : "text-red-700"}`}>{result.text}</p>}
      <Button className="w-full" loading={busy} disabled={summary.changedProducts === 0 || busy} onClick={onApply}>
        {busy ? `Acertando ${progress} de ${summary.changedProducts}...` : "Acertar estoque"}
      </Button>
      <Button className="w-full" variant="ghost" disabled={busy || summary.countedProducts === 0} onClick={onClear}>
        Começar de novo
      </Button>
    </section>
  );
}
