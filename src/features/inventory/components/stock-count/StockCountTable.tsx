import { parseCountInput, type CountableProduct, type StockCounts } from "@/features/inventory/inventory.count.rules";

interface StockCountTableProps {
  products: CountableProduct[];
  counts: StockCounts;
  onChange: (productId: string, value: number | null) => void;
}

function differenceText(stock: number, counted: number | undefined) {
  if (counted === undefined) return { text: "—", className: "text-slate-400" };
  const difference = counted - stock;
  if (difference === 0) return { text: "Confere", className: "text-green-700" };
  return difference > 0 ? { text: `Sobrou ${difference}`, className: "text-blue-700" } : { text: `Faltou ${-difference}`, className: "text-red-700" };
}

/** Lista para digitar o que foi contado. Vazio = ainda não contado (não mexe). */
export function StockCountTable({ products, counts, onChange }: StockCountTableProps) {
  if (products.length === 0) return <p className="p-4 text-sm text-slate-500">Nenhum produto encontrado.</p>;

  return (
    <ul className="divide-y divide-slate-100">
      {products.map((product) => {
        const counted = counts[product.id];
        const difference = differenceText(product.stock, counted);
        return (
          <li key={product.id} className="flex flex-wrap items-center gap-3 p-3 sm:flex-nowrap">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-900">{product.name}</p>
              <p className="text-xs text-slate-500">
                Código {product.sku} · No sistema: {product.stock}
              </p>
            </div>
            <label className="sr-only" htmlFor={`count-${product.id}`}>
              Quantidade contada de {product.name}
            </label>
            <input
              id={`count-${product.id}`}
              inputMode="numeric"
              placeholder="Contado"
              value={counted ?? ""}
              onChange={(event) => {
                const value = parseCountInput(event.target.value);
                if (!Number.isNaN(value)) onChange(product.id, value);
              }}
              className="h-10 w-24 rounded-lg border border-slate-200 px-3 text-right text-sm"
            />
            <span className={`w-24 text-right text-sm font-medium ${difference.className}`}>{difference.text}</span>
          </li>
        );
      })}
    </ul>
  );
}
