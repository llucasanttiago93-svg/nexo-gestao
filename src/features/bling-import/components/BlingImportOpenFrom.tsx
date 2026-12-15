import type { BlingImport } from "@/features/bling-import/hooks/useBlingImport";

/** O backup não diz quais vendas ainda estão em aberto: a pessoa escolhe a partir de que dia. */
export function BlingImportOpenFrom({ flow }: { flow: BlingImport }) {
  return (
    <div className="space-y-2 rounded-lg border border-slate-200 p-4">
      <label htmlFor="bling-open-from" className="block text-sm font-medium text-slate-900">
        Vendas que ainda não foram enviadas
      </label>
      <p className="text-xs text-slate-500">
        O backup do Bling não diz quais vendas estão em aberto. As vendas a partir deste dia entram como "Em aberto";
        as anteriores, como concluídas. Deixe em branco para todas entrarem como concluídas.
      </p>
      <input
        id="bling-open-from"
        type="date"
        value={flow.openFrom}
        onChange={(event) => flow.setOpenFrom(event.target.value)}
        className="h-11 w-full rounded-lg border border-slate-300 px-3 text-sm sm:w-56"
      />
    </div>
  );
}
