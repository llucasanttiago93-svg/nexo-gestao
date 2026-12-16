import { useState } from "react";

import { POS_FIELD } from "@/features/pos/components/pos.styles";
import { FreightQuote } from "@/features/shipping/components/freight-quote/FreightQuote";

import type { OrderCreateItem } from "@/features/orders/orders.types";
import type { PosCheckout } from "@/features/pos/hooks/usePosCheckout";

interface PosShippingFieldProps {
  checkout: PosCheckout;
  items: OrderCreateItem[];
  /** CEP do cliente escolhido. */
  customerZip: string;
}

const OPTION = "h-11 rounded-lg border px-3 text-sm font-medium transition";

/** Primeiro passo do pagamento: retira na loja (segue direto) ou entregar (frete digitado ou calculado pelos Correios). */
export function PosShippingField({ checkout, items, customerZip }: PosShippingFieldProps) {
  const [chosen, setChosen] = useState(false);
  const delivering = chosen || checkout.shipping > 0;

  const pickup = () => {
    checkout.setShippingText("");
    setChosen(false);
    // Retirada não tem mais nada a preencher: segue direto para a forma de pagamento.
    checkout.setPaymentStep("method");
  };

  return (
    <fieldset aria-label="Entrega" className="space-y-2">
      <div className="grid grid-cols-2 gap-2">
        <button type="button" aria-pressed={!delivering} onClick={pickup}
          className={`${OPTION} ${!delivering ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}>
          Retira na loja
        </button>
        <button type="button" aria-pressed={delivering} onClick={() => setChosen(true)}
          className={`${OPTION} ${delivering ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}>
          Entregar (frete)
        </button>
      </div>

      {delivering && (
        <div className="space-y-2 rounded-lg bg-slate-50 p-3">
          <label htmlFor="pos-shipping" className="block text-sm font-medium text-slate-700">Valor do frete (R$)</label>
          <input id="pos-shipping" inputMode="decimal" placeholder="0,00" value={checkout.shippingText}
            onChange={(event) => checkout.setShippingText(event.target.value)} className={POS_FIELD} />
          <FreightQuote key={customerZip} customerZip={customerZip} lines={items} onChoose={checkout.chooseShipping} />
        </div>
      )}
    </fieldset>
  );
}
