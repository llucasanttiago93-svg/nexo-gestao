import Button from "@/components/ui/Button";
import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { BoxRow } from "@/features/shipping/components/settings/BoxRow";
import { useShippingBoxesQuery } from "@/features/shipping/hooks/shipping.queries";
import { useShippingBoxesForm } from "@/features/shipping/hooks/useShippingBoxesForm";

import type { ShippingBox } from "@/features/shipping/shipping.types";

function BoxesEditor({ saved }: { saved: ShippingBox[] }) {
  const form = useShippingBoxesForm(saved);

  return (
    <>
      {form.boxes.length === 0 && (
        <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
          Nenhuma caixa cadastrada. Cadastre as caixas que você usa (ex.: Pequena, Média, Grande) para escolher na hora da etiqueta.
        </p>
      )}
      <div className="space-y-3">
        {form.boxes.map((box, index) => (
          <BoxRow
            key={box.id ?? `nova-${index}`}
            box={box}
            onName={(name) => form.changeName(index, name)}
            onNumber={(field, text) => form.changeNumber(index, field, text)}
            onRemove={() => form.removeBox(index)}
          />
        ))}
      </div>
      <Button size="sm" variant={form.boxes.length === 0 ? "secondary" : "ghost"} onClick={form.addBox}>+ Adicionar caixa</Button>

      {form.error && <InlineAlert message={form.error} />}
      {/* Salvar só aparece quando há algo novo ou alterado; sem mudança, não há o que salvar. */}
      {form.changed && (
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={form.submit} loading={form.isSaving}>Salvar caixas</Button>
          <Button variant="ghost" onClick={form.discard} disabled={form.isSaving}>Desfazer</Button>
          <span className="text-sm text-amber-700">Há mudanças ainda não salvas.</span>
        </div>
      )}
      {!form.changed && form.saved && <p className="text-sm text-green-700">Caixas salvas.</p>}
    </>
  );
}

/** Caixas de envio da empresa: na etiqueta, o Nexo sugere a menor onde os produtos cabem. */
export function ShippingBoxesForm() {
  const query = useShippingBoxesQuery();

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div>
        <h2 className="text-base font-semibold text-slate-900">Suas caixas</h2>
        <p className="mt-1 text-sm text-slate-500">
          Medidas por dentro e o peso da caixa vazia. Na etiqueta, o Nexo sugere a menor caixa onde os produtos cabem.
        </p>
      </div>
      {query.isError && <ErrorPanel title="Não foi possível carregar as caixas" error={query.error} onRetry={() => void query.refetch()} />}
      {query.isLoading && <div className="h-24 animate-pulse rounded-xl bg-slate-100" />}
      {query.data && <BoxesEditor saved={query.data} />}
    </section>
  );
}
