import { Link } from "react-router-dom";

import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { ReorderFilters } from "@/features/purchases/components/reorder/ReorderFilters";
import { ReorderList } from "@/features/purchases/components/reorder/ReorderList";
import { ReorderSummary } from "@/features/purchases/components/reorder/ReorderSummary";
import { useReorderSuggestions } from "@/features/purchases/hooks/useReorderSuggestions";

export function PurchaseReorder() {
  const state = useReorderSuggestions();
  const empty = !state.isLoading && !state.error && state.suggestions.length === 0;

  return (
    <div className="space-y-6">
      <div>
        <Link to="/purchases" className="text-sm text-slate-500 hover:text-slate-800">← Voltar às compras</Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-gray-900">O que comprar</h1>
        <p className="mt-1 text-sm text-gray-500">
          Veja os produtos que estão acabando, com a quantidade sugerida pelas suas vendas.
        </p>
      </div>

      <ReorderFilters state={state} />

      {state.error && (
        <ErrorPanel title="Não foi possível montar a sugestão de compra" error={state.error} onRetry={() => void state.refetch()} />
      )}
      {state.isLoading && <p className="text-sm text-slate-500">Calculando pelas suas vendas...</p>}
      {empty && (
        <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
          Nenhum produto precisa de compra agora. Se quiser um aviso antes, defina o estoque mínimo no cadastro do produto.
        </p>
      )}

      {state.suggestions.length > 0 && (
        <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
          <ReorderList state={state} />
          <ReorderSummary state={state} />
        </div>
      )}
    </div>
  );
}
