import { PackageSearch } from "lucide-react";

import { QuantityStepper } from "@/features/orders/components/order-create/QuantityStepper";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { PosProductPicker } from "@/features/pos/hooks/usePosProductPicker";

/** Ficha do produto escolhido: preço, estoque e quantidade antes de lançar na venda. */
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
      <div className="min-w-0">
        <p className="text-base font-semibold text-slate-900">{product.name}</p>
        <p className="text-xs text-slate-500">Código {product.sku}{product.barcode ? ` · Barras ${product.barcode}` : ""}</p>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <p className="text-3xl font-bold text-slate-900">{formatCurrency(product.price)}</p>
        <p className={`text-sm font-medium ${blocked ? "text-red-600" : "text-slate-600"}`}>
          {blocked ? "Sem estoque para lançar" : `${picker.available} disponível`}
        </p>
      </div>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-end gap-3">
        <div>
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Quantidade</span>
          <QuantityStepper value={picker.quantity} max={Math.max(picker.available, 1)} onChange={picker.setQuantity} labelSuffix={`de ${product.name}`}
            className="h-11 w-36 rounded-lg border border-slate-200" buttonClassName="h-full w-11" inputClassName="w-full text-center text-sm" iconSize={16} />
        </div>
        <div className="text-right">
          <span className="block text-xs text-slate-500">Subtotal</span>
          <span className="text-lg font-semibold text-slate-900">{formatCurrency(product.price * picker.quantity)}</span>
        </div>
      </div>
      <div className="grid grid-cols-[1fr_2fr] gap-2">
        <button type="button" onClick={picker.clear} className="h-11 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50">Cancelar</button>
        <button type="button" onClick={picker.insert} disabled={blocked} autoFocus
          className="h-11 rounded-lg bg-green-600 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50">
          Inserir na venda
        </button>
      </div>
    </div>
  );
}
