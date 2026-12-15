import { useState } from "react";

import { useCreateLabelMutation, useQuoteMutation } from "@/features/shipping/hooks/shipping.mutations";
import { useShippingSettingsQuery } from "@/features/shipping/hooks/shipping.queries";
import { useLabelDocument } from "@/features/shipping/hooks/useLabelDocument";
import { usePackageChoice } from "@/features/shipping/hooks/usePackageChoice";
import { getErrorMessage } from "@/utils/errors";

/** "Gerar etiqueta dos Correios": caixa (sugerida pelos produtos), serviço com preço e prazo, e gerar. */
export function useCorreiosLabelForm(orderId: string, onDone: () => void) {
  const settings = useShippingSettingsQuery();
  const document = useLabelDocument(orderId);
  const quote = useQuoteMutation();
  const create = useCreateLabelMutation();
  // Mudou a caixa: o preço cotado não vale mais.
  const pack = usePackageChoice(orderId, () => quote.reset());
  const [serviceCode, setServiceCode] = useState<string | null>(null);

  const services = settings.data?.services ?? [];
  const chosen = serviceCode ?? services[0]?.code ?? "";
  const { size } = pack;

  const runQuote = () => size && quote.mutate({ orderId, size });

  function submit() {
    if (!size) return;
    const price = quote.data?.find((option) => option.serviceCode === chosen)?.price ?? null;
    create.mutate({ orderId, serviceCode: chosen, package: size, price }, { onSuccess: onDone });
  }

  const loadError = settings.error ?? pack.error;
  return {
    isLoading: settings.isLoading || pack.isLoading,
    loadError: loadError ? getErrorMessage(loadError, "Não foi possível carregar os dados do envio") : null,
    document,
    pack,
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
