import type { ReactNode } from "react";

import { PosCorreiosFreight } from "@/features/pos/components/PosCorreiosFreight";
import { POS_FIELD, POS_LABEL } from "@/features/pos/components/pos.styles";
import { SHIPPING_KINDS, type ShippingKind } from "@/features/pos/pos.shipping.rules";

import type { OrderCreateItem } from "@/features/orders/orders.types";
import type { PosShippingState } from "@/features/pos/hooks/usePosShipping";

interface PosShippingSectionProps {
  shipping: PosShippingState;
  items: OrderCreateItem[];
  /** CEP do cliente escolhido. */
  customerZip: string;
  /** Campo que fica na mesma linha do frete (o desconto), para economizar espaço. */
  sideField?: ReactNode;
}

const VALUE_LABEL: Record<ShippingKind, string> = {
  typed: "Frete (R$)",
  correios: "Frete Correios (R$)",
  own_courier: "Motoboy (R$)",
};

/** Frete: um campo vazio para digitar o valor, ou outro tipo (Correios, motoboy) escolhido ao lado. */
export function PosShippingSection({ shipping, items, customerZip, sideField }: PosShippingSectionProps) {
  const { kind } = shipping;
  const waitingCorreios = kind === "correios" && !shipping.correios;

  return (
    <section aria-label="Frete" className="space-y-3">
      <div className="grid grid-cols-2 gap-3 @lg:grid-cols-3">
        <div className="min-w-0">
          <label htmlFor="pos-shipping" className={`${POS_LABEL} truncate`}>{VALUE_LABEL[kind]}</label>
          <input id="pos-shipping" inputMode="decimal" value={shipping.valueText} onChange={(event) => shipping.setValueText(event.target.value)}
            disabled={waitingCorreios} placeholder={waitingCorreios ? "Calcule abaixo" : "Sem frete"}
            className={`${POS_FIELD} disabled:bg-slate-50 disabled:text-slate-400`} />
        </div>
        <div className="min-w-0">
          <label htmlFor="pos-shipping-kind" className={POS_LABEL}>Tipo de frete</label>
          <select id="pos-shipping-kind" value={kind} onChange={(event) => shipping.setKind(event.target.value as ShippingKind)} className={POS_FIELD}>
            {SHIPPING_KINDS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </div>
        {sideField && <div className="col-span-2 min-w-0 @lg:col-span-1">{sideField}</div>}
      </div>
      {kind === "correios" && <PosCorreiosFreight key={customerZip} shipping={shipping} items={items} customerZip={customerZip} />}
    </section>
  );
}
