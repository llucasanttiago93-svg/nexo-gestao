import { PosCorreiosFreight } from "@/features/pos/components/PosCorreiosFreight";
import { POS_FIELD, POS_LABEL } from "@/features/pos/components/pos.styles";
import { SHIPPING_MODES } from "@/features/pos/pos.shipping.rules";

import type { OrderCreateItem } from "@/features/orders/orders.types";
import type { PosShippingState } from "@/features/pos/hooks/usePosShipping";

interface PosShippingSectionProps {
  shipping: PosShippingState;
  items: OrderCreateItem[];
  /** CEP do cliente escolhido. */
  customerZip: string;
}

/** Frete: escolher primeiro como vai (sem frete, com valor, Correios, motoboy); depois aparecem só os campos daquela escolha. */
export function PosShippingSection({ shipping, items, customerZip }: PosShippingSectionProps) {
  const { mode } = shipping;
  const valueLabel = mode === "own_courier" ? "Valor da entrega do motoboy (R$)" : mode === "correios" ? "Frete cobrado (R$)" : "Valor do frete (R$)";
  const showValue = mode === "manual" || mode === "own_courier" || (mode === "correios" && shipping.correios);

  return (
    <section aria-label="Frete" className="space-y-3">
      <h3 className="text-sm font-semibold text-slate-900">Frete</h3>
      <div className="grid grid-cols-2 gap-2 @xl:grid-cols-4">
        {SHIPPING_MODES.map((option) => {
          const active = option.value === mode;
          return (
            <button key={option.value} type="button" aria-pressed={active} onClick={() => shipping.setMode(option.value)} title={option.hint}
              className={`min-h-11 rounded-lg border px-2 py-2 text-sm font-medium transition ${active ? "border-green-600 bg-green-600 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}>
              {option.label}
            </button>
          );
        })}
      </div>
      {mode === "correios" && <PosCorreiosFreight key={customerZip} shipping={shipping} items={items} customerZip={customerZip} />}
      {showValue && (
        <div>
          <label htmlFor="pos-shipping" className={POS_LABEL}>{valueLabel}</label>
          <input id="pos-shipping" inputMode="decimal" placeholder="0,00" value={shipping.valueText} onChange={(event) => shipping.setValueText(event.target.value)} className={POS_FIELD} />
        </div>
      )}
    </section>
  );
}
