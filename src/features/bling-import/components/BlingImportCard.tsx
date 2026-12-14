import { DatabaseBackup } from "lucide-react";
import { Link } from "react-router-dom";

import { Can } from "@/features/permissions/components/Can";

/** Atalho em Configurações para trazer tudo do Bling. */
export function BlingImportCard() {
  return (
    <Can permission="settings.edit">
      <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex gap-3">
          <div className="h-fit rounded-lg bg-blue-50 p-2 text-blue-600"><DatabaseBackup className="h-5 w-5" /></div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">Vindo do Bling?</h2>
            <p className="mt-1 text-sm text-slate-500">Traga produtos, clientes, vendas antigas, fiado e contas a pagar de uma vez, com o backup do Bling.</p>
          </div>
        </div>
        <Link to="/settings/import-bling" className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700">
          Trazer dados do Bling
        </Link>
      </section>
    </Can>
  );
}
