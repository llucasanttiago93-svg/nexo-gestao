import { Printer, Search, Trash2 } from "lucide-react";

import Button from "@/components/ui/Button";
import { useProductLabels } from "@/features/products/hooks/useProductLabels";
import { LABEL_LAYOUTS, type LabelLayout } from "@/features/products/products.labels.format";
import { useSettings } from "@/features/settings/hooks/useSettings";

const FIELD = "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

type Labels = ReturnType<typeof useProductLabels>;

function LabelSearch({ labels }: { labels: Labels }) {
  const { formatCurrency } = useSettings();
  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-3 top-2.5 h-5 w-5 text-slate-400" aria-hidden="true" />
      <input value={labels.search} onChange={(e) => labels.setSearch(e.target.value)} className={`${FIELD} pl-10`}
        placeholder="Buscar produto pelo nome, código ou código de barras" aria-label="Buscar produto" />
      {labels.results.length > 0 && (
        <ul className="absolute z-10 mt-1 w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg">
          {labels.results.map((product) => (
            <li key={product.id}>
              <button type="button" onClick={() => labels.add(product)} className="flex w-full justify-between px-3 py-2 text-left text-sm hover:bg-blue-50">
                <span>{product.name} <span className="text-xs text-slate-500">· {product.sku}</span></span>
                <span className="font-medium">{formatCurrency(product.price)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function LabelList({ labels }: { labels: Labels }) {
  const { formatCurrency } = useSettings();
  if (labels.selected.length === 0) {
    return (
      <p className="rounded-lg bg-slate-50 p-6 text-center text-sm text-slate-500">
        Busque e escolha os produtos. A quantidade começa igual ao estoque (uma etiqueta por peça); mude se quiser.
      </p>
    );
  }
  return (
    <ul className="divide-y divide-slate-100">
      {labels.selected.map(({ product, quantity }) => (
        <li key={product.id} className="flex items-center gap-3 py-2 text-sm">
          <span className="min-w-0 flex-1">
            <span className="block truncate font-medium text-slate-800">{product.name}</span>
            <span className="text-xs text-slate-500">{formatCurrency(product.price)} · {product.barcode || product.sku}</span>
          </span>
          <input type="number" min={0} value={quantity} aria-label={`Etiquetas de ${product.name}`}
            onChange={(e) => labels.setQuantity(product.id, Number(e.target.value) || 0)} className="h-9 w-20 rounded-lg border border-slate-200 px-2 text-right" />
          <button type="button" onClick={() => labels.remove(product.id)} aria-label={`Tirar ${product.name}`} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600">
            <Trash2 className="h-4 w-4" />
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Montar e imprimir etiquetas de preço com código de barras. */
export function ProductLabels() {
  const labels = useProductLabels();

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <LabelSearch labels={labels} />
        <LabelList labels={labels} />
      </section>

      <aside className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:self-start">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-slate-500">Tipo de etiqueta</span>
          <select value={labels.layout} onChange={(e) => labels.setLayout(e.target.value as LabelLayout)} className={FIELD}>
            {LABEL_LAYOUTS.map((layout) => <option key={layout.value} value={layout.value}>{layout.label}</option>)}
          </select>
        </label>
        <p className="text-sm text-slate-600">
          <strong>{labels.total}</strong> {labels.total === 1 ? "etiqueta" : "etiquetas"}. Na janela de impressão, deixe a escala em 100% (sem "ajustar à página").
        </p>
        <Button className="w-full" onClick={labels.print} disabled={labels.total === 0}>
          <Printer className="h-4 w-4" /> Imprimir etiquetas
        </Button>
        {labels.selected.length > 0 && (
          <button type="button" onClick={labels.clear} className="w-full text-sm text-slate-500 hover:text-red-700">Limpar a lista</button>
        )}
      </aside>
    </div>
  );
}
