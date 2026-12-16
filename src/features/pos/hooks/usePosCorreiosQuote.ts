import { useState } from "react";

import { useCartQuoteMutation } from "@/features/shipping/hooks/shipping.mutations";
import { useShippingBoxesQuery, useShippingSettingsQuery } from "@/features/shipping/hooks/shipping.queries";
import { cartQuoteKey, type CartLine } from "@/features/shipping/shipping.quote.rules";
import { getErrorMessage } from "@/utils/errors";

import type { PosShippingState } from "@/features/pos/hooks/usePosShipping";
import type { PackageChoice } from "@/features/shipping/services/shipping-quote.service";
import type { PackageSize, QuoteOption } from "@/features/shipping/shipping.types";

/** "auto" = o sistema escolhe a caixa pelos produtos; "custom" = medidas digitadas na hora; ou o id da caixa cadastrada. */
export type BoxPick = "auto" | "custom" | string;

const EMPTY_SIZE: PackageSize = { weightKg: 0, widthCm: 0, heightCm: 0, lengthCm: 0 };

interface CorreiosQuoteOptions {
  shipping: PosShippingState;
  lines: CartLine[];
  customerZip: string;
}

/** Frete pelos Correios no caixa: CEP, caixa (escolhida ou medida na hora), cotação e o serviço escolhido. */
export function usePosCorreiosQuote({ shipping, lines, customerZip }: CorreiosQuoteOptions) {
  const settings = useShippingSettingsQuery();
  const boxes = useShippingBoxesQuery();
  const quote = useCartQuoteMutation();
  const [zip, setZip] = useState(customerZip);
  const [box, setBox] = useState<BoxPick>("auto");
  const [size, setSize] = useState<PackageSize>(EMPTY_SIZE);
  const [quotedKey, setQuotedKey] = useState<string | null>(null);

  const choice: PackageChoice = box === "auto" ? null : box === "custom" ? { size } : { boxId: box };
  const key = `${cartQuoteKey(zip, lines)}|${JSON.stringify(choice)}`;
  const isFresh = Boolean(quote.data) && quotedKey === key;

  return {
    isLoading: settings.isLoading,
    connected: Boolean(settings.data?.correiosConnectedAt),
    boxes: boxes.data ?? [],
    zip,
    setZip,
    box,
    chooseBox: (next: BoxPick) => {
      setBox(next);
      if (next === "custom") setSize(quote.data?.size ?? settings.data?.defaultPackage ?? EMPTY_SIZE);
    },
    size,
    changeSize: (field: keyof PackageSize, text: string) => {
      const value = Number(text.replace(",", "."));
      setSize((current) => ({ ...current, [field]: Number.isFinite(value) ? value : 0 }));
    },
    canCalculate: lines.length > 0,
    calculate: () => {
      setQuotedKey(key);
      quote.mutate({ zipCode: zip, lines, choice });
    },
    isQuoting: quote.isPending,
    error: quote.isError && quotedKey === key ? getErrorMessage(quote.error, "Não foi possível calcular o frete") : null,
    result: isFresh ? (quote.data ?? null) : null,
    /** Já calculou, mas os produtos, o CEP ou a caixa mudaram depois. */
    isStale: Boolean(quote.data) && !isFresh,
    chosen: shipping.correios?.serviceCode ?? null,
    choose: (option: QuoteOption) => {
      if (option.price === null || !quote.data) return;
      shipping.chooseCorreios({ serviceCode: option.serviceCode, serviceName: option.serviceName, size: quote.data.size }, option.price);
    },
  };
}

export type PosCorreiosQuote = ReturnType<typeof usePosCorreiosQuote>;
