import { ShoppingBasket } from "lucide-react";

import { PosCartItem } from "@/features/pos/components/PosCartItem";

import type { OrderCreateItem } from "@/features/orders/orders.types";

interface PosCartProps {
  items: OrderCreateItem[];
  stockOf: (productId: string) => number;
  onQuantityChange: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
}

export function PosCart({ items, stockOf, onQuantityChange, onRemove }: PosCartProps) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-14 text-center text-slate-500">
        <ShoppingBasket className="h-10 w-10 text-slate-300" />
        <p className="mt-3 text-sm">Nenhum produto na venda.</p>
        <p className="text-xs text-slate-400">Busque pelo nome ou passe o código de barras.</p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-slate-100">
      {items.map((item) => (
        <PosCartItem
          key={item.productId}
          item={item}
          stock={stockOf(item.productId)}
          onQuantityChange={(quantity) => onQuantityChange(item.productId, quantity)}
          onRemove={() => onRemove(item.productId)}
        />
      ))}
    </ul>
  );
}
