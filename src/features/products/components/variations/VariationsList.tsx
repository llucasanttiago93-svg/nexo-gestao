import { Pencil, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";

import { Can } from "@/features/permissions/components/Can";
import { formatVariationLabel } from "@/features/products/products.variations";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { Product } from "@/features/products/products.types";

interface VariationsListProps {
  variations: Product[];
  onDelete: (variation: Product) => void;
}

/** Variações do produto, cada uma com SKU, preço e estoque próprios. */
export function VariationsList({ variations, onDelete }: VariationsListProps) {
  const { formatCurrency } = useSettings();

  return (
    <ul className="divide-y divide-slate-100">
      {variations.map((variation) => (
        <li key={variation.id} className="flex items-center gap-3 py-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-900">
              {formatVariationLabel(variation.variationAttributes) || variation.name}
              {variation.status === "inactive" && <span className="ml-2 text-xs font-normal text-slate-400">inativa</span>}
            </p>
            <p className="text-xs text-slate-500">
              {variation.sku} · {formatCurrency(variation.price)} · {variation.stock} em estoque
            </p>
          </div>

          <Can permission="products.edit">
            <Link
              to={`/products/${variation.id}/edit`}
              aria-label={`Editar ${variation.name}`}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <Pencil className="h-4 w-4" />
            </Link>
          </Can>

          <Can permission="products.delete">
            <button
              type="button"
              onClick={() => onDelete(variation)}
              aria-label={`Excluir ${variation.name}`}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </Can>
        </li>
      ))}
    </ul>
  );
}
