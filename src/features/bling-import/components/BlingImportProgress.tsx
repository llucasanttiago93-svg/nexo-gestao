import { CheckCircle2, Circle, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";

import { IMPORT_STEP_LABELS, IMPORT_STEP_ORDER } from "@/features/bling-import/bling-import.constants";

import type { BlingImport } from "@/features/bling-import/hooks/useBlingImport";

function StepIcon({ state }: { state: "done" | "current" | "waiting" }) {
  if (state === "done") return <CheckCircle2 className="h-5 w-5 text-green-600" />;
  if (state === "current") return <Loader2 className="h-5 w-5 animate-spin text-blue-600" />;
  return <Circle className="h-5 w-5 text-slate-300" />;
}

/** Andamento da importação, parte por parte; no fim, o resultado. */
export function BlingImportProgress({ flow }: { flow: BlingImport }) {
  const current = flow.progress ? IMPORT_STEP_ORDER.indexOf(flow.progress.step) : -1;
  const finished = Boolean(flow.result);

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div>
        <h2 className="text-base font-semibold text-slate-900">{finished ? "Pronto! Tudo importado" : "3. Importando..."}</h2>
        <p className="mt-1 text-sm text-slate-500">
          {finished ? "Confira os produtos, os clientes e o fiado. Depois acerte o saldo de cada banco." : "Pode levar alguns minutos. Não feche esta página."}
        </p>
      </div>

      <ul className="space-y-2">
        {IMPORT_STEP_ORDER.map((step, index) => {
          const state = finished || index < current ? "done" : index === current && flow.isRunning ? "current" : "waiting";
          const added = flow.result?.[step];
          return (
            <li key={step} className="flex items-center gap-3 text-sm">
              <StepIcon state={state} />
              <span className={state === "waiting" ? "text-slate-400" : "text-slate-800"}>{IMPORT_STEP_LABELS[step]}</span>
              {state === "current" && flow.progress && flow.progress.total > 1 && (
                <span className="text-xs text-slate-500">{flow.progress.done.toLocaleString("pt-BR")} de {flow.progress.total.toLocaleString("pt-BR")}</span>
              )}
              {added !== undefined && <span className="text-xs text-slate-500">{added.toLocaleString("pt-BR")} novos</span>}
            </li>
          );
        })}
      </ul>

      {flow.runError && (
        <div className="space-y-3 rounded-lg bg-red-50 p-4 text-sm text-red-700">
          <p>A importação parou no meio. O responsável pelo sistema já foi avisado. O que já entrou está salvo; tente de novo para continuar de onde parou.</p>
          <p className="text-xs">{flow.runError}</p>
          <button type="button" onClick={flow.retry} className="h-10 rounded-lg bg-red-600 px-4 font-semibold text-white hover:bg-red-700">Tentar de novo</button>
        </div>
      )}

      {finished && (
        <div className="flex flex-wrap gap-2">
          <Link to="/products" className="h-10 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">Ver produtos</Link>
          <Link to="/customers" className="h-10 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">Ver clientes</Link>
          <Link to="/finance/debtors" className="h-10 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">Quem está devendo</Link>
          <Link to="/finance" className="h-10 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">Acertar saldo dos bancos</Link>
        </div>
      )}
    </section>
  );
}
