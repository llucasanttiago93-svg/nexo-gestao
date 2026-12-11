import { COVER_DAYS_OPTIONS, SALES_PERIOD_OPTIONS } from "@/features/purchases/purchases.reorder.rules";

import type { ReorderState } from "@/features/purchases/hooks/useReorderSuggestions";

const FIELD = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm";

/** Escolhas da sugestão: quantos dias de venda olhar e para quantos dias comprar. */
export function ReorderFilters({ state }: { state: ReorderState }) {
  return (
    <section className="grid gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2">
      <label className="space-y-1 text-sm font-medium text-slate-700">
        <span>Olhar as vendas dos últimos</span>
        <select className={FIELD} value={state.periodDays} onChange={(event) => state.setPeriodDays(Number(event.target.value))}>
          {SALES_PERIOD_OPTIONS.map((days) => <option key={days} value={days}>{days} dias</option>)}
        </select>
      </label>
      <label className="space-y-1 text-sm font-medium text-slate-700">
        <span>Comprar para durar</span>
        <select className={FIELD} value={state.coverDays} onChange={(event) => state.setCoverDays(Number(event.target.value))}>
          {COVER_DAYS_OPTIONS.map((days) => <option key={days} value={days}>{days} dias</option>)}
        </select>
      </label>
      <p className="text-xs leading-5 text-slate-500 sm:col-span-2">
        A quantidade sugerida cobre as vendas do período escolhido e ainda deixa o estoque mínimo do produto.
        Você pode mudar a quantidade antes de criar a compra.
      </p>
    </section>
  );
}
