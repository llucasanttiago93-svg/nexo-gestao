import { Search } from "lucide-react";

import { useSettings } from "@/features/settings/hooks/useSettings";

import type { PurchaseProduct } from "@/features/purchases/purchases.types";

interface PurchaseProductSearchProps {
  term: string;
  results: PurchaseProduct[];
  onTermChange: (value: string) => void;
  onPick: (product: PurchaseProduct) => void;
}

/** Busca o produto por nome, SKU ou leitor de código de barras (Enter adiciona o primeiro). */
export function PurchaseProductSearch({ term, results, onTermChange, onPick }: PurchaseProductSearchProps) {
  const { formatCurrency } = useSettings();

  return (
    <div className="relative">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (results[0]) onPick(results[0]);
        }}
      >
        <label className="relative block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            value={term}
            onChange={(event) => onTermChange(event.target.value)}
            placeholder="Adicionar produto: nome, SKU ou código de barras"
            aria-label="Buscar produto"
            className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </label>
      </form>

      {term.trim() && results.length === 0 && (
        <p className="mt-2 text-sm text-slate-500">Nenhum produto ativo encontrado.</p>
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
                  <span className="block text-xs text-slate-500">{product.sku} · {product.stock} em estoque</span>
                </span>
                <span className="shrink-0 text-xs text-slate-500">
                  custo {formatCurrency(product.costPrice)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
