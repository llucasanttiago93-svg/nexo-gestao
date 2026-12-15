import { useState } from "react";

import { FreightQuote } from "@/features/shipping/components/freight-quote/FreightQuote";

import type { usePosCheckout } from "@/features/pos/hooks/usePosCheckout";
import type { OrderCreateItem } from "@/features/orders/orders.types";

interface PosShippingFieldProps {
  checkout: ReturnType<typeof usePosCheckout>;
  items: OrderCreateItem[];
  /** CEP do cliente escolhido. */
  customerZip: string;
}

const FIELD = "h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

/** Venda para entregar: frete digitado ou calculado pelos Correios. Fechado, a venda é levada na hora. */
export function PosShippingField({ checkout, items, customerZip }: PosShippingFieldProps) {
  const [open, setOpen] = useState(false);
  const showing = open || checkout.shipping > 0;

  if (!showing) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="text-sm font-medium text-blue-700 hover:underline">
        + Vai entregar? Adicionar frete
      </button>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label htmlFor="pos-shipping" className="block text-sm font-medium text-slate-700">Frete</label>
        <button type="button" onClick={() => { checkout.setShippingText(""); setOpen(false); }} className="text-xs font-medium text-slate-500 hover:text-red-700">
          Tirar frete
        </button>
      </div>
      <input id="pos-shipping" inputMode="decimal" placeholder="0,00" value={checkout.shippingText}
        onChange={(event) => checkout.setShippingText(event.target.value)} className={FIELD} />
      <FreightQuote key={customerZip} customerZip={customerZip} lines={items} onChoose={checkout.chooseShipping} />
    </div>
  );
}
