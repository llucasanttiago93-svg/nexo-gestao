import { useState } from "react";

import { useCreateLabelMutation, useQuoteMutation } from "@/features/shipping/hooks/shipping.mutations";
import { useLabelDocument } from "@/features/shipping/hooks/useLabelDocument";
import { useShippingSettingsQuery, useSuggestedPackageQuery } from "@/features/shipping/hooks/shipping.queries";
import { getErrorMessage } from "@/utils/errors";

import type { PackageSize } from "@/features/shipping/shipping.types";

/** "Gerar etiqueta dos Correios": caixa (sugerida pelos produtos), serviço com preço e prazo, e gerar. */
export function useCorreiosLabelForm(orderId: string, onDone: () => void) {
  const settings = useShippingSettingsQuery();
  const suggested = useSuggestedPackageQuery(orderId, true);
  const document = useLabelDocument(orderId);
  const quote = useQuoteMutation();
  const create = useCreateLabelMutation();
  // O que a pessoa mudou na caixa; o resto vem da sugestão.
  const [edited, setEdited] = useState<Partial<PackageSize>>({});
  const [serviceCode, setServiceCode] = useState<string | null>(null);

  const size: PackageSize | null = suggested.data ? { ...suggested.data, ...edited } : null;
  const services = settings.data?.services ?? [];
  const chosen = serviceCode ?? services[0]?.code ?? "";

  function changeSize(field: keyof PackageSize, text: string) {
    const value = Number(text.replace(",", "."));
    setEdited((current) => ({ ...current, [field]: Number.isFinite(value) ? value : 0 }));
    quote.reset();
  }

  const runQuote = () => size && quote.mutate({ orderId, size });

  function submit() {
    if (!size) return;
    const price = quote.data?.find((option) => option.serviceCode === chosen)?.price ?? null;
    create.mutate({ orderId, serviceCode: chosen, package: size, price }, { onSuccess: onDone });
  }

  const loadError = settings.error ?? suggested.error;
  return {
    isLoading: settings.isLoading || suggested.isLoading,
    loadError: loadError ? getErrorMessage(loadError, "Não foi possível carregar os dados do envio") : null,
    document,
    size,
    changeSize,
    services,
    serviceCode: chosen,
    setServiceCode,
    quotes: quote.data ?? null,
    runQuote,
    isQuoting: quote.isPending,
    quoteError: quote.isError ? getErrorMessage(quote.error, "Não foi possível cotar o frete") : null,
    submit,
    isCreating: create.isPending,
    createError: create.isError ? getErrorMessage(create.error, "Não foi possível gerar a etiqueta") : null,
  };
}
