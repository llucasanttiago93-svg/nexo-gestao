import { Truck } from "lucide-react";
import { Link } from "react-router-dom";

import { Can } from "@/features/permissions/components/Can";

/** Atalho em Configurações para o envio e as etiquetas. */
export function ShippingSettingsCard() {
  return (
    <Can permission="settings.edit">
      <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex gap-3">
          <div className="h-fit rounded-lg bg-amber-50 p-2 text-amber-600"><Truck className="h-5 w-5" /></div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">Envio e etiquetas</h2>
            <p className="mt-1 text-sm text-slate-500">Ligue o contrato dos Correios para gerar a etiqueta de envio direto do pedido.</p>
          </div>
        </div>
        <Link to="/settings/shipping" className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50">
          Configurar envio
        </Link>
      </section>
    </Can>
  );
}
