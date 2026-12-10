import { Lock } from "lucide-react";
import { Link } from "react-router-dom";

/** Mostrado no lugar de uma tela cujo módulo não está no plano da empresa. */
export function ModuleLockedNotice() {
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
        <Lock className="h-5 w-5 text-slate-500" />
      </div>
      <h2 className="mt-4 text-lg font-semibold text-slate-900">Recurso fora do seu plano</h2>
      <p className="mt-2 text-sm leading-6 text-slate-500">
        Esta área não faz parte do plano atual da sua empresa. Mude de plano para liberar.
      </p>
      <Link
        to="/subscription"
        className="mt-6 inline-flex h-10 items-center justify-center rounded-lg bg-slate-900 px-5 text-sm font-semibold text-white transition hover:bg-slate-800"
      >
        Ver planos
      </Link>
    </div>
  );
}
