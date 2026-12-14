import { Trash2 } from "lucide-react";

import Button from "@/components/ui/Button";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { useProductKitEditor } from "@/features/products/hooks/useProductKitEditor";

import type { KitItem } from "@/features/products/products.kit.rules";

const inputClass = "h-10 w-full rounded-lg border border-[var(--color-border)] px-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100";

interface KitItemRowProps {
  item: KitItem;
  onQuantity: (quantity: number) => void;
  onRemove: () => void;
}

function KitItemRow({ item, onQuantity, onRemove }: KitItemRowProps) {
  return (
    <li className="flex items-center gap-3 py-2">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-[var(--color-text-primary)]">{item.name}</p>
        <p className="text-xs text-[var(--color-text-secondary)]">{item.stock} em estoque</p>
      </div>
      <label className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
        Qtd.
        <input
          type="number"
          min="1"
          max="1000"
          value={item.quantity}
          onChange={(event) => onQuantity(Math.round(Number(event.target.value)))}
          className="h-9 w-20 rounded-lg border border-[var(--color-border)] px-2 text-sm"
        />
      </label>
      <button type="button" onClick={onRemove} aria-label={`Tirar ${item.name} do kit`} className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600">
        <Trash2 className="h-4 w-4" />
      </button>
    </li>
  );
}

/** Composição do kit: quais produtos (e quantos) formam este produto. */
export function ProductKitSection({ productId }: { productId: string }) {
  const kit = useProductKitEditor(productId);

  return (
    <section className="space-y-4 rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-sm sm:p-6">
      <div>
        <h2 className="text-base font-semibold text-[var(--color-text-primary)]">Kit (produto montado com outros)</h2>
        <p className="mt-1 text-sm leading-6 text-[var(--color-text-secondary)]">
          Se este produto é um kit, diga quais produtos vão dentro. Ao vender o kit, o Nexo baixa o estoque de cada item;
          ao cancelar ou devolver, devolve. O estoque do kit é quantos dá para montar.
        </p>
      </div>

      {kit.items.length > 0 ? (
        <>
          <ul className="divide-y divide-slate-100">
            {kit.items.map((item) => (
              <KitItemRow key={item.componentId} item={item} onQuantity={(quantity) => kit.setQuantity(item.componentId, quantity)} onRemove={() => kit.remove(item.componentId)} />
            ))}
          </ul>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Dá para montar <strong className="text-[var(--color-text-primary)]">{kit.available}</strong> kit(s) com o estoque de hoje.
          </p>
        </>
      ) : (
        !kit.query.isLoading && <p className="text-sm text-[var(--color-text-secondary)]">Este produto não é kit. Busque abaixo os produtos que vão dentro dele.</p>
      )}

      <div className="relative">
        <input value={kit.search} onChange={(event) => kit.setSearch(event.target.value)} placeholder="Buscar produto para colocar no kit..." className={inputClass} />
        {kit.candidates.length > 0 && (
          <ul className="absolute z-10 mt-1 w-full overflow-hidden rounded-lg border border-[var(--color-border)] bg-white shadow-lg">
            {kit.candidates.map((product) => (
              <li key={product.id}>
                <button type="button" onClick={() => kit.add(product)} className="flex w-full justify-between px-3 py-2 text-left text-sm hover:bg-slate-50">
                  <span className="truncate">{product.name}</span>
                  <span className="ml-3 shrink-0 text-xs text-slate-500">{product.stock} em estoque</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {kit.error && <InlineAlert message={kit.error} />}
      {kit.isDirty && (
        <Button type="button" onClick={kit.save} disabled={kit.isSaving}>
          {kit.items.length > 0 ? "Salvar kit" : "Deixar de ser kit"}
        </Button>
      )}
    </section>
  );
}
