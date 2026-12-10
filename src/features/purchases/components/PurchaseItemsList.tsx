import { PackagePlus } from "lucide-react";

import { PurchaseItemRow } from "@/features/purchases/components/PurchaseItemRow";

import type { PurchaseForm } from "@/features/purchases/hooks/usePurchaseForm";

/** Produtos da compra, com cabeçalho de colunas no computador. */
export function PurchaseItemsList({ form }: { form: PurchaseForm }) {
  if (form.items.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-200 px-4 py-10 text-center">
        <PackagePlus className="h-8 w-8 text-slate-300" />
        <p className="mt-2 text-sm text-slate-500">Busque acima os produtos que chegaram.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="hidden grid-cols-[1fr_96px_128px_112px_40px] gap-3 border-b border-slate-200 pb-2 text-xs font-medium uppercase tracking-wide text-slate-500 sm:grid">
        <span>Produto</span>
        <span>Qtd.</span>
        <span>Custo unit.</span>
        <span className="text-right">Total</span>
        <span />
      </div>

      <ul className="space-y-3 sm:space-y-0">
        {form.items.map((item) => (
          <PurchaseItemRow
            key={item.productId}
            item={item}
            onChange={(changes) => form.updateItem(item.productId, changes)}
            onRemove={() => form.removeItem(item.productId)}
          />
        ))}
      </ul>
    </div>
  );
}
