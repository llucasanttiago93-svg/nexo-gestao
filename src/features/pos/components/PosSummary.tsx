import { PosCart } from "@/features/pos/components/PosCart";
import { PosItemEditModal } from "@/features/pos/components/PosItemEditModal";

import type { PosSale } from "@/features/pos/hooks/usePosSale";

/** Itens da venda (meio da tela, como no Bling). Os totais ficam na aba Pagamento e na barra de baixo. */
export function PosSummary({ sale }: { sale: PosSale }) {
  const { cart, customerName } = sale;
  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-900">
          Itens da venda {cart.items.length > 0 && <span className="font-normal text-slate-500">({cart.items.length})</span>}
        </h2>
        <span className="truncate text-xs text-slate-500">{customerName ?? "Consumidor final"}</span>
      </div>
      <PosCart items={cart.items} onEdit={sale.itemEditor.open} />
      <PosItemEditModal editor={sale.itemEditor} />
    </div>
  );
}
