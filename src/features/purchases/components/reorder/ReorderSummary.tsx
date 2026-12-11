import Button from "@/components/ui/Button";
import { Can } from "@/features/permissions/components/Can";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { ReorderState } from "@/features/purchases/hooks/useReorderSuggestions";

/** Total estimado e o botão que leva os itens para uma nova compra. */
export function ReorderSummary({ state }: { state: ReorderState }) {
  const { formatCurrency } = useSettings();

  return (
    <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:sticky lg:top-4">
      <h2 className="text-sm font-semibold text-slate-900">Resumo</h2>
      <dl className="space-y-1 text-sm text-slate-600">
        <div className="flex justify-between"><dt>Produtos marcados</dt><dd>{state.selectedCount}</dd></div>
        <div className="flex justify-between"><dt>Custo estimado</dt><dd className="font-semibold text-slate-900">{formatCurrency(state.total)}</dd></div>
      </dl>
      <p className="text-xs leading-5 text-slate-500">
        O custo usa o último valor pago em cada produto. Na próxima tela você escolhe o fornecedor e confere os preços.
      </p>
      <Can permission="purchases.create">
        <Button className="w-full" disabled={state.selectedCount === 0} onClick={state.createPurchase}>
          Criar compra com estes itens
        </Button>
      </Can>
    </section>
  );
}
