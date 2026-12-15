import { useState } from "react";

import { useSaveShippingPreferencesMutation } from "@/features/shipping/hooks/shipping.mutations";
import { getErrorMessage } from "@/utils/errors";

import type { PackageSize, ShippingService, ShippingSettings } from "@/features/shipping/shipping.types";

/** Serviços do contrato (código + nome) e a caixa padrão. */
export function useShippingPreferencesForm(settings: ShippingSettings) {
  const mutation = useSaveShippingPreferencesMutation();
  const [services, setServices] = useState<ShippingService[]>(settings.services);
  const [defaultPackage, setDefaultPackage] = useState<PackageSize>(settings.defaultPackage);

  const touched = () => mutation.reset();

  function changeService(index: number, field: keyof ShippingService, value: string) {
    setServices((current) => current.map((service, position) => (position === index ? { ...service, [field]: value } : service)));
    touched();
  }

  function changePackage(field: keyof PackageSize, text: string) {
    const value = Number(text.replace(",", "."));
    setDefaultPackage((current) => ({ ...current, [field]: Number.isFinite(value) ? value : 0 }));
    touched();
  }

  return {
    services,
    changeService,
    addService: () => { setServices((current) => [...current, { code: "", name: "" }]); touched(); },
    removeService: (index: number) => { setServices((current) => current.filter((_, position) => position !== index)); touched(); },
    defaultPackage,
    changePackage,
    submit: () => mutation.mutate({ services, defaultPackage }),
    isSaving: mutation.isPending,
    saved: mutation.isSuccess,
    error: mutation.isError ? getErrorMessage(mutation.error, "Não foi possível salvar") : null,
  };
}
