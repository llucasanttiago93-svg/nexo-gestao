import { Loader2 } from "lucide-react";

import { summarizePlan } from "@/features/bling-import/bling-import.plan.rules";
import { BlingImportOpenFrom } from "@/features/bling-import/components/BlingImportOpenFrom";

import type { BlingImport } from "@/features/bling-import/hooks/useBlingImport";
import type { ImportPlan } from "@/features/bling-import/bling-import.types";

function Notes({ plan }: { plan: ImportPlan }) {
  return (
    <div className="space-y-2 text-sm text-slate-600">
      <p className="font-medium text-slate-800">Como fica:</p>
      <ul className="list-disc space-y-1 pl-5">
        <li>O estoque de cada produto fica igual ao do Bling hoje (estoque negativo vira zero).</li>
        <li>As vendas antigas aparecem nos relatórios e no histórico de cada cliente, mas não mexem no estoque nem no saldo dos bancos.</li>
        <li>Os caixas e bancos começam com saldo zero: depois, acerte o saldo de cada um em Financeiro › Caixas e bancos.</li>
        <li>Se a internet cair no meio, é só importar de novo: o que já entrou não se repete.</li>
      </ul>
      {plan.skipped.length > 0 && (
        <>
          <p className="pt-2 font-medium text-slate-800">Fica de fora:</p>
          <ul className="list-disc space-y-1 pl-5">{plan.skipped.map((line) => <li key={line}>{line}</li>)}</ul>
        </>
      )}
      {plan.missingFiles.length > 0 && (
        <p className="rounded-lg bg-amber-50 p-3 text-amber-800">
          Não vieram no arquivo: {plan.missingFiles.join(", ")}. O resto entra normalmente.
        </p>
      )}
    </div>
  );
}

/** O que foi encontrado no backup, antes de gravar. */
export function BlingImportSummary({ flow, plan }: { flow: BlingImport; plan: ImportPlan }) {
  return (
    <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div>
        <h2 className="text-base font-semibold text-slate-900">2. Confira o que vai entrar</h2>
        <p className="mt-1 text-sm text-slate-500">Isto foi o que o Nexo encontrou no seu backup.</p>
      </div>

      <dl className="divide-y divide-slate-100 rounded-lg border border-slate-200">
        {summarizePlan(plan).map((line) => (
          <div key={line.label} className="flex items-start justify-between gap-4 px-4 py-3">
            <dt>
              <span className="block text-sm font-medium text-slate-900">{line.label}</span>
              {line.detail && <span className="block text-xs text-slate-500">{line.detail}</span>}
            </dt>
            <dd className="text-lg font-semibold text-slate-900">{line.count.toLocaleString("pt-BR")}</dd>
          </div>
        ))}
      </dl>

      <Notes plan={plan} />

      <BlingImportOpenFrom flow={flow} />

      <button
        type="button"
        onClick={flow.start}
        disabled={flow.isRunning}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 sm:w-auto"
      >
        {flow.isRunning && <Loader2 className="h-4 w-4 animate-spin" />}
        Importar tudo para o Nexo
      </button>
    </section>
  );
}
