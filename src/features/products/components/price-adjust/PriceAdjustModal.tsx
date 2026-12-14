import Button from "@/components/ui/Button";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { Modal } from "@/components/ui/Modal";
import { useProductCategoryOptions } from "@/features/categories/hooks/categories.queries";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { PriceRounding } from "@/features/products/products.rules";
import type { usePriceAdjust } from "@/features/products/hooks/usePriceAdjust";

const ROUNDING_OPTIONS: { value: PriceRounding; label: string; hint: string }[] = [
  { value: "cents", label: "Centavos exatos", hint: "Ex.: R$ 54,89" },
  { value: "ninety", label: "Terminar em ,90", hint: "Ex.: R$ 54,90" },
  { value: "whole", label: "Valor inteiro", hint: "Ex.: R$ 55,00" },
];

const FIELD = "w-full rounded-lg border border-[var(--color-border)] px-3 py-2.5 text-sm";

type Adjust = ReturnType<typeof usePriceAdjust>;

/** Janela "Reajustar preços": aumenta ou baixa o preço de venda de vários produtos de uma vez. */
export function PriceAdjustModal({ adjust }: { adjust: Adjust }) {
  const { formatCurrency } = useSettings();
  const { options } = useProductCategoryOptions();

  return (
    <Modal open={adjust.open} onClose={adjust.close} title="Reajustar preços"
      description="Aumente (ou baixe) o preço de venda de vários produtos de uma vez, como quando o fornecedor sobe os preços.">
      {adjust.updated !== null ? (
        <div className="space-y-4">
          <p className="text-sm">Pronto: {adjust.updated} {adjust.updated === 1 ? "produto teve" : "produtos tiveram"} o preço reajustado.</p>
          <Button onClick={adjust.close} className="w-full">Fechar</Button>
        </div>
      ) : (
        <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); adjust.submit(); }}>
          <label className="block text-sm font-medium">
            Quais produtos
            <select className={`${FIELD} mt-1`} value={adjust.categoryId} onChange={(e) => adjust.setCategoryId(e.target.value)}>
              <option value="">Todos os produtos</option>
              {options.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
            </select>
            <span className="mt-1 block text-xs font-normal text-slate-500">Escolhendo uma categoria, as subcategorias entram junto.</span>
          </label>
          <label className="block text-sm font-medium">
            Quanto (%)
            <input className={`${FIELD} mt-1`} inputMode="decimal" placeholder="Ex.: 10 para aumentar, -5 para baixar"
              value={adjust.percentText} onChange={(e) => adjust.setPercentText(e.target.value)} />
          </label>
          <fieldset>
            <legend className="text-sm font-medium">Arredondar o novo preço</legend>
            <div className="mt-1 grid gap-2 sm:grid-cols-3">
              {ROUNDING_OPTIONS.map((option) => (
                <label key={option.value} className="flex cursor-pointer flex-col rounded-lg border border-[var(--color-border)] p-2 text-sm has-[:checked]:border-blue-500 has-[:checked]:bg-blue-50">
                  <span><input type="radio" name="rounding" className="mr-1" checked={adjust.rounding === option.value}
                    onChange={() => adjust.setRounding(option.value)} />{option.label}</span>
                  <span className="text-xs text-slate-500">{option.hint}</span>
                </label>
              ))}
            </div>
          </fieldset>
          {adjust.example !== null && (
            <p className="rounded-lg bg-slate-50 p-3 text-sm">
              Exemplo: um produto de {formatCurrency(49.9)} passa a custar <strong>{formatCurrency(adjust.example)}</strong>.
              O preço de custo não muda.
            </p>
          )}
          {adjust.error && <InlineAlert message={adjust.error} />}
          <div className="flex gap-2">
            <Button type="button" variant="secondary" onClick={adjust.close} className="flex-1">Cancelar</Button>
            <Button type="submit" loading={adjust.isSaving} disabled={adjust.example === null} className="flex-1">Reajustar preços</Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
