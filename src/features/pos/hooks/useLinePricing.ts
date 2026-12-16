import { useState } from "react";

import { resolveDiscount, toMoneyText } from "@/features/pos/pos.rules";
import { parseBrazilianDecimal } from "@/utils/decimal";

export type DiscountMode = "value" | "percent";

/** Preço unitário e desconto (R$ ou %) de um item, como digitados na ficha do produto ou na edição do item. */
export function useLinePricing() {
  const [priceText, setPriceText] = useState("");
  const [discountText, setDiscountText] = useState("");
  const [discountMode, setDiscountMode] = useState<DiscountMode>("value");

  /** Valores em reais para a quantidade escolhida (desconto nunca passa do valor do item). */
  function resolve(quantity: number) {
    const unitPrice = Math.max(parseBrazilianDecimal(priceText) || 0, 0);
    const gross = Math.round(unitPrice * quantity * 100) / 100;
    return { unitPrice, discount: resolveDiscount(gross, parseBrazilianDecimal(discountText) || 0, discountMode) };
  }

  return {
    priceText,
    setPriceText,
    discountText,
    setDiscountText,
    discountMode,
    toggleDiscountMode: () => setDiscountMode((mode) => (mode === "value" ? "percent" : "value")),
    resolve,
    load: (unitPrice: number, discount: number) => {
      setPriceText(unitPrice > 0 ? unitPrice.toFixed(2).replace(".", ",") : "0,00");
      setDiscountText(toMoneyText(discount));
      setDiscountMode("value");
    },
  };
}

export type LinePricingForm = ReturnType<typeof useLinePricing>;
