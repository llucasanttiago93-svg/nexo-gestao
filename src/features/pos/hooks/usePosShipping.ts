import { useState } from "react";

import { toMoneyText } from "@/features/pos/pos.rules";
import { buildShippingDetails, kindFor, resolveShippingValue, restoreShipping, shippingModeFor, type CorreiosChoice, type ShippingKind } from "@/features/pos/pos.shipping.rules";
import { parseBrazilianDecimal } from "@/utils/decimal";

import type { OrderShippingDetails } from "@/features/orders/orders.types";

/** Frete da venda: campo de valor (vazio = sem frete) ou outro tipo (Correios com caixa e serviço, motoboy da loja). */
export function usePosShipping() {
  const [kind, setKindState] = useState<ShippingKind>("typed");
  const [valueText, setValueText] = useState("");
  const [correios, setCorreios] = useState<CorreiosChoice | null>(null);
  const typed = parseBrazilianDecimal(valueText) || 0;
  const mode = shippingModeFor(kind, typed);

  function setKind(next: ShippingKind) {
    if (next === kind) return;
    setKindState(next);
    setCorreios(null);
    // Nos Correios o valor vem do serviço escolhido; nos outros, o que já foi digitado continua.
    if (next === "correios") setValueText("");
  }

  return {
    kind,
    setKind,
    mode,
    valueText,
    setValueText,
    correios,
    value: resolveShippingValue(mode, typed),
    details: buildShippingDetails(mode, correios),
    /** Serviço dos Correios escolhido: o preço vai para o frete (dá para mudar depois). */
    chooseCorreios: (choice: CorreiosChoice, price: number) => {
      setCorreios(choice);
      setValueText(toMoneyText(price));
    },
    load: (details: OrderShippingDetails | null | undefined, shipping: number) => {
      const restored = restoreShipping(details, shipping);
      setKindState(kindFor(restored.mode));
      setCorreios(restored.correios);
      setValueText(shipping > 0 ? toMoneyText(shipping) : "");
    },
    reset: () => {
      setKindState("typed");
      setCorreios(null);
      setValueText("");
    },
  };
}

export type PosShippingState = ReturnType<typeof usePosShipping>;
