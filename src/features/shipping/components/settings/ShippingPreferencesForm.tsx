import { Trash2 } from "lucide-react";

import Button from "@/components/ui/Button";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { PackageFields } from "@/features/shipping/components/PackageFields";
import { useShippingPreferencesForm } from "@/features/shipping/hooks/useShippingPreferencesForm";

import type { ShippingSettings } from "@/features/shipping/shipping.types";

const INPUT = "h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100";

/** Serviços que aparecem na hora de gerar a etiqueta e a caixa usada quando o produto não tem medidas. */
export function ShippingPreferencesForm({ settings }: { settings: ShippingSettings }) {
  const form = useShippingPreferencesForm(settings);

  return (
    <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div>
        <h2 className="text-base font-semibold text-slate-900">Serviços do contrato</h2>
        <p className="mt-1 text-sm text-slate-500">O código de cada serviço está no seu contrato (ex.: 03298 para PAC e 03220 para SEDEX).</p>
      </div>

      <div className="space-y-2">
        {form.services.map((service, index) => (
          <div key={index} className="grid grid-cols-[6rem_1fr_auto] items-center gap-2">
            <input aria-label="Código do serviço" value={service.code} onChange={(event) => form.changeService(index, "code", event.target.value)} inputMode="numeric" maxLength={5} placeholder="03298" className={INPUT} />
            <input aria-label="Nome do serviço" value={service.name} onChange={(event) => form.changeService(index, "name", event.target.value)} placeholder="PAC" className={INPUT} />
            <button type="button" onClick={() => form.removeService(index)} aria-label={`Remover ${service.name || "serviço"}`} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        <Button size="sm" variant="ghost" onClick={form.addService}>+ Adicionar serviço</Button>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-slate-900">Peso e medidas padrão</h3>
        <p className="mb-3 mt-1 text-sm text-slate-500">
          Usados quando os produtos do pedido não têm peso e medidas no cadastro, ou não cabem em nenhuma das suas caixas.
        </p>
        <PackageFields idPrefix="default-package" size={form.defaultPackage} onChange={form.changePackage} />
      </div>

      {form.error && <InlineAlert message={form.error} />}
      <div className="flex items-center gap-3">
        <Button onClick={form.submit} loading={form.isSaving} disabled={!form.changed} title={form.changed ? undefined : "Mude algum campo para salvar"}>
          Salvar serviços e medidas
        </Button>
        {form.saved && !form.changed && <span className="text-sm text-green-700">Salvo.</span>}
      </div>
    </section>
  );
}
