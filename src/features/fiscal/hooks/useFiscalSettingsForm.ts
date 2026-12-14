import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { fiscalSettingsSchema, type FiscalSettingsFormData } from "@/features/fiscal/fiscal.schema";
import { useSaveFiscalSettingsMutation } from "@/features/fiscal/hooks/fiscal.mutations";
import { useFiscalSettingsQuery } from "@/features/fiscal/hooks/fiscal.queries";

import type { FiscalSettings } from "@/features/fiscal/fiscal.types";

function toFormValues(settings: FiscalSettings): FiscalSettingsFormData {
  return {
    taxRegime: settings.taxRegime,
    legalName: settings.legalName,
    stateRegistration: settings.stateRegistration,
    municipalRegistration: settings.municipalRegistration,
    cnae: settings.cnae,
    environment: settings.environment,
    nfeSeries: settings.nfeSeries,
    nfeNextNumber: settings.nfeNextNumber,
    nfceSeries: settings.nfceSeries,
    nfceNextNumber: settings.nfceNextNumber,
    icmsRate: settings.icmsRate,
    simplesCreditRate: settings.simplesCreditRate,
    pisRate: settings.pisRate,
    cofinsRate: settings.cofinsRate,
    additionalInfo: settings.additionalInfo,
  };
}

/** Número vazio no campo opcional vira `null`. */
export const optionalNumber = (value: unknown) => (value === "" || value === null ? null : Number(value));

/**
 * Formulário da configuração fiscal: carrega o que está salvo e grava.
 * `onSaved` roda depois de salvar (ex.: abrir a próxima etapa).
 */
export function useFiscalSettingsForm(onSaved?: () => void) {
  const query = useFiscalSettingsQuery();
  const mutation = useSaveFiscalSettingsMutation();
  const [hasInvalid, setHasInvalid] = useState(false);
  const form = useForm<FiscalSettingsFormData>({ resolver: zodResolver(fiscalSettingsSchema) });
  const { reset, control } = form;

  useEffect(() => {
    if (query.data) reset(toFormValues(query.data));
  }, [query.data, reset]);

  const regime = useWatch({ control, name: "taxRegime" });
  const environment = useWatch({ control, name: "environment" });

  const onSubmit = form.handleSubmit(
    async (data) => {
      setHasInvalid(false);
      await mutation.mutateAsync(data);
      reset(data);
      onSaved?.();
    },
    () => setHasInvalid(true),
  );

  return { form, query, mutation, onSubmit, regime, environment, hasInvalid };
}
