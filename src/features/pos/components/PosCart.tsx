import { Store } from "lucide-react";

import { PosCartItem } from "@/features/pos/components/PosCartItem";

import type { OrderCreateItem } from "@/features/orders/orders.types";

interface PosCartProps {
  items: OrderCreateItem[];
  onEdit: (item: OrderCreateItem) => void;
}

export function PosCart({ items, onEdit }: PosCartProps) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center text-slate-500">
        <Store className="h-20 w-20 text-green-100" strokeWidth={1.5} aria-hidden="true" />
        <p className="mt-3 text-sm">Nenhum produto na venda ainda.</p>
        <p className="text-xs text-slate-400">Busque na aba Produto pelo nome, código ou código de barras.</p>
      </div>
    );
  }

  return (
    <div>
      <p className="mb-1 text-xs text-slate-400">Clique no item para mudar a quantidade, o valor ou o desconto.</p>
      <ul className="divide-y divide-slate-100">
        {items.map((item) => <PosCartItem key={item.productId} item={item} onEdit={() => onEdit(item)} />)}
      </ul>
    </div>
  );
}
