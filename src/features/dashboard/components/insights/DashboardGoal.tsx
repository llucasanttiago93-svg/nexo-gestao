import { useState } from "react";

import { LearnMore } from "@/components/ui/LearnMore";

import { CARD_CLASS, HINT_CLASS, TITLE_CLASS } from "@/features/dashboard/components/insights/insights.styles";
import { calculateGoalProgress } from "@/features/dashboard/dashboard.insights.rules";
import { useSaveMonthlyGoalMutation } from "@/features/dashboard/hooks/dashboard.mutations";
import { useSettings } from "@/features/settings/hooks/useSettings";
import { getErrorMessage } from "@/utils/errors";

function GoalForm({ initial, onDone }: { initial: number; onDone: () => void }) {
  const [value, setValue] = useState(initial ? String(initial) : "");
  const mutation = useSaveMonthlyGoalMutation();
  return (
    <form
      className="mt-3 flex flex-wrap items-center gap-2"
      onSubmit={(event) => { event.preventDefault(); mutation.mutate(Number(value.replace(/\./g, "").replace(",", ".")), { onSuccess: onDone }); }}
    >
      <input value={value} onChange={(event) => setValue(event.target.value)} inputMode="decimal" placeholder="Ex.: 30000" aria-label="Meta do mês em reais"
        className="h-10 w-40 rounded-lg border border-[var(--color-border)] px-3 text-sm" />
      <button type="submit" disabled={mutation.isPending} className="h-10 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60">Salvar meta</button>
      {mutation.isError && <p className="w-full text-sm text-red-600">{getErrorMessage(mutation.error, "Não foi possível salvar a meta.")}</p>}
    </form>
  );
}

/** Meta de vendas do mês: quanto já foi, quanto falta e quanto vender por dia. */
export function DashboardGoal({ revenue, goal }: { revenue: number; goal: number }) {
  const { formatCurrency } = useSettings();
  const [editing, setEditing] = useState(false);
  const now = new Date();
  const progress = calculateGoalProgress(revenue, goal, now.getDate(), new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate());

  return (
    <section className={CARD_CLASS}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className={TITLE_CLASS}>Meta de vendas deste mês</h2>
          <p className={HINT_CLASS}>{progress ? `${formatCurrency(revenue)} de ${formatCurrency(goal)}` : "Defina quanto quer vender este mês e acompanhe aqui."}</p>
        </div>
        <button type="button" onClick={() => setEditing((open) => !open)} className="text-sm font-medium text-[var(--color-primary)] hover:underline">
          {progress ? "Mudar meta" : "Definir meta"}
        </button>
      </div>
      {progress && (
        <>
          <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={progress.percent} aria-valuemin={0} aria-valuemax={100}>
            <div className={`h-full rounded-full ${progress.percent >= 100 ? "bg-green-600" : "bg-blue-600"}`} style={{ width: `${Math.min(progress.percent, 100)}%` }} />
          </div>
          <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
            {progress.remaining > 0
              ? `${progress.percent}% · faltam ${formatCurrency(progress.remaining)} (${formatCurrency(progress.perDay)} por dia)`
              : `Meta batida! ${progress.percent}% da meta.`}
          </p>
        </>
      )}
      {editing && <GoalForm initial={goal} onDone={() => setEditing(false)} />}
      <LearnMore className="mt-3">
        Quanto você quer vender no mês. A barra mostra quanto já foi vendido do dia 1 até hoje, e o Nexo calcula quanto
        precisa vender por dia, nos dias que faltam, para chegar lá. No dia 1 do mês seguinte a contagem recomeça (a meta continua a mesma até você mudar).
      </LearnMore>
    </section>
  );
}
