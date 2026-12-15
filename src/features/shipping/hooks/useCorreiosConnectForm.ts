import { useState } from "react";

import { useConnectCorreiosMutation } from "@/features/shipping/hooks/shipping.mutations";
import { getErrorMessage } from "@/utils/errors";

import type { CorreiosConnectInput } from "@/features/shipping/shipping.inputs";
import type { ShippingSettings } from "@/features/shipping/shipping.types";

/** Usuário, código de acesso e cartão de postagem do contrato dos Correios. */
export function useCorreiosConnectForm(settings: ShippingSettings) {
  const mutation = useConnectCorreiosMutation();
  const [values, setValues] = useState<CorreiosConnectInput>({
    user: settings.correiosUser ?? "",
    accessCode: "",
    card: settings.correiosCard ?? "",
    environment: settings.correiosEnvironment,
  });

  function change<K extends keyof CorreiosConnectInput>(field: K, value: CorreiosConnectInput[K]) {
    setValues((current) => ({ ...current, [field]: value }));
    mutation.reset();
  }

  return {
    values,
    change,
    submit: () => mutation.mutate(values, { onSuccess: () => setValues((current) => ({ ...current, accessCode: "" })) }),
    isSaving: mutation.isPending,
    saved: mutation.isSuccess,
    error: mutation.isError ? getErrorMessage(mutation.error, "Não foi possível ligar os Correios") : null,
  };
}
