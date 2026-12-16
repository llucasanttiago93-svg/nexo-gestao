import { PackageSearch } from "lucide-react";

import { PosLinePricingFields } from "@/features/pos/components/PosLinePricingFields";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { PosProductPicker } from "@/features/pos/hooks/usePosProductPicker";

/** Ficha do produto escolhido (como no Bling): quantidade, valor unitário e desconto antes de lançar na venda. */
export function PosProductPreview({ picker }: { picker: PosProductPicker }) {
  const { formatCurrency } = useSettings();
  const product = picker.selected;

  if (!product) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 px-4 py-10 text-center">
        <PackageSearch className="h-10 w-10 text-slate-300" aria-hidden="true" />
        <p className="mt-2 text-sm text-slate-500">Busque um produto para ver o preço e o estoque antes de lançar.</p>
      </div>
    );
  }

  const blocked = picker.available < 1;
  return (
    <div className="space-y-4 rounded-xl border border-slate-200 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-base font-semibold text-slate-900">{product.name}</p>
          <p className="text-xs text-slate-500">Código {product.sku}{product.barcode ? ` · Barras ${product.barcode}` : ""} · Preço {formatCurrency(product.price)}</p>
        </div>
        <p className={`text-sm font-medium ${blocked ? "text-red-600" : "text-slate-600"}`}>
          {blocked ? "Sem estoque para lançar" : `${picker.available} disponível`}
        </p>
      </div>
      <PosLinePricingFields idPrefix="pos-pick" productName={product.name} quantity={picker.quantity} max={picker.available}
        onQuantityChange={picker.setQuantity} pricing={picker.pricing} />
      <div className="grid grid-cols-[1fr_2fr] gap-2">
        <button type="button" onClick={picker.clear} className="h-11 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50">Cancelar</button>
        <button type="button" onClick={picker.insert} disabled={blocked}
          className="h-11 rounded-lg bg-green-600 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50">
          Inserir na venda
        </button>
      </div>
    </div>
  );
}
