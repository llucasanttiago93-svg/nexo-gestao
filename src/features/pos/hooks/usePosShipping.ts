import { useState } from "react";

import { toMoneyText } from "@/features/pos/pos.rules";
import { buildShippingDetails, resolveShippingValue, restoreShipping, type CorreiosChoice } from "@/features/pos/pos.shipping.rules";
import { parseBrazilianDecimal } from "@/utils/decimal";

import type { OrderShippingDetails, ShippingMode } from "@/features/orders/orders.types";

/** Frete da venda: sem frete, valor digitado, Correios (caixa + serviço) ou motoboy próprio. */
export function usePosShipping() {
  const [mode, setModeState] = useState<ShippingMode>("none");
  const [valueText, setValueText] = useState("");
  const [correios, setCorreios] = useState<CorreiosChoice | null>(null);

  function setMode(next: ShippingMode) {
    setModeState(next);
    if (next !== mode) {
      setCorreios(null);
      setValueText("");
    }
  }

  return {
    mode,
    setMode,
    valueText,
    setValueText,
    correios,
    value: resolveShippingValue(mode, parseBrazilianDecimal(valueText) || 0),
    details: buildShippingDetails(mode, correios),
    /** Serviço dos Correios escolhido: o preço vai para o frete (dá para mudar depois). */
    chooseCorreios: (choice: CorreiosChoice, price: number) => {
      setCorreios(choice);
      setValueText(toMoneyText(price));
    },
    load: (details: OrderShippingDetails | null | undefined, shipping: number) => {
      const restored = restoreShipping(details, shipping);
      setModeState(restored.mode);
      setCorreios(restored.correios);
      setValueText(toMoneyText(shipping));
    },
    reset: () => {
      setModeState("none");
      setCorreios(null);
      setValueText("");
    },
  };
}

export type PosShippingState = ReturnType<typeof usePosShipping>;
