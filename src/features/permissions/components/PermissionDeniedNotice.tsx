import { ShieldAlert } from "lucide-react";

/** Mostrado no lugar de uma tela que o papel do usuário não libera. */
export function PermissionDeniedNotice() {
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
        <ShieldAlert className="h-5 w-5 text-slate-500" />
      </div>
      <h2 className="mt-4 text-lg font-semibold text-slate-900">Acesso não permitido</h2>
      <p className="mt-2 text-sm leading-6 text-slate-500">
        O seu papel na empresa não dá acesso a esta tela. Peça ao responsável pela conta
        para ajustar a sua permissão.
      </p>
    </div>
  );
}
