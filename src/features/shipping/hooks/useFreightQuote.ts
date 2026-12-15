import { useState } from "react";

import { useCartQuoteMutation } from "@/features/shipping/hooks/shipping.mutations";
import { useShippingSettingsQuery } from "@/features/shipping/hooks/shipping.queries";
import { cartQuoteKey, type CartLine } from "@/features/shipping/shipping.quote.rules";
import { getErrorMessage } from "@/utils/errors";

import type { QuoteOption } from "@/features/shipping/shipping.types";

export const PICKUP = "pickup";

export interface FreightQuoteOptions {
  /** CEP do cliente escolhido (dá para trocar na hora). */
  customerZip: string;
  lines: CartLine[];
  /** Valor do frete escolhido (0 = retirada). */
  onChoose: (price: number) => void;
}

/** "Calcular frete": CEP, cotação dos Correios e a escolha do serviço, que preenche o frete. */
export function useFreightQuote({ customerZip, lines, onChoose }: FreightQuoteOptions) {
  const settings = useShippingSettingsQuery();
  const quote = useCartQuoteMutation();
  const [zip, setZip] = useState(customerZip);
  const [quotedKey, setQuotedKey] = useState<string | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);

  const key = cartQuoteKey(zip, lines);
  const isFresh = Boolean(quote.data) && quotedKey === key;

  function calculate() {
    setQuotedKey(key);
    setChosen(null);
    quote.mutate({ zipCode: zip, lines });
  }

  function choose(option: QuoteOption) {
    if (option.price === null) return;
    setChosen(option.serviceCode);
    onChoose(option.price);
  }

  function pickup() {
    setChosen(PICKUP);
    onChoose(0);
  }

  return {
    isLoading: settings.isLoading,
    connected: Boolean(settings.data?.correiosConnectedAt),
    zip,
    setZip,
    canCalculate: lines.length > 0,
    calculate,
    isQuoting: quote.isPending,
    error: quote.isError && quotedKey === key ? getErrorMessage(quote.error, "Não foi possível calcular o frete") : null,
    result: isFresh ? (quote.data ?? null) : null,
    /** Já calculou, mas o carrinho ou o CEP mudaram depois. */
    isStale: Boolean(quote.data) && !isFresh,
    chosen,
    choose,
    pickup,
  };
}
