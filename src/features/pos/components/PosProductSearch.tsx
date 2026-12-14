import { ScanBarcode } from "lucide-react";
import type { RefObject } from "react";

import { useSettings } from "@/features/settings/hooks/useSettings";

import type { PosProduct } from "@/features/pos/pos.types";

interface PosProductSearchProps {
  term: string;
  results: PosProduct[];
  warning: string | null;
  onTermChange: (value: string) => void;
  onSubmit: () => void;
  onPick: (product: PosProduct) => void;
  inputRef: RefObject<HTMLInputElement | null>;
  /** "3*código": mostra que vão entrar 3 unidades. */
  quantityHint: number | null;
}

/** Campo de busca do caixa: digite o nome, o SKU ou passe o leitor de código de barras. */
export function PosProductSearch({ term, results, warning, onTermChange, onSubmit, onPick, inputRef, quantityHint }: PosProductSearchProps) {
  const { formatCurrency } = useSettings();

  return (
    <div className="relative">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <label className="relative block">
          <ScanBarcode className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            ref={inputRef}
            autoFocus
            value={term}
            onChange={(event) => onTermChange(event.target.value)}
            placeholder="Buscar produto ou passar o código de barras (F2)"
            aria-label="Buscar produto"
            className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </label>
      </form>

      {quantityHint && <p className="mt-2 text-sm text-blue-700">Vão entrar {quantityHint} unidades do produto escolhido.</p>}
      {warning && <p role="alert" className="mt-2 text-sm text-amber-700">{warning}</p>}
      {!term && !warning && (
        <p className="mt-2 text-xs text-slate-400">Dica: digite 3*código para lançar 3 unidades de uma vez.</p>
      )}

      {results.length > 0 && (
        <ul className="absolute inset-x-0 top-14 z-20 max-h-80 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg">
          {results.map((product) => (
            <li key={product.id}>
              <button
                type="button"
                onClick={() => onPick(product)}
                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-slate-50 active:bg-slate-100"
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-slate-900">{product.name}</span>
                  <span className={`block text-xs ${product.stock > 0 ? "text-slate-500" : "text-red-600"}`}>
                    {product.sku} · {product.stock > 0 ? `${product.stock} em estoque` : "sem estoque"}
                  </span>
                </span>
                <span className="shrink-0 text-sm font-semibold text-slate-900">{formatCurrency(product.price)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
