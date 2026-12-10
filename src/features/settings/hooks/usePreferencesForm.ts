import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { useSaveCompanyPreferencesMutation } from "@/features/settings/hooks/settings.mutations";
import { useCompanyPreferencesQuery } from "@/features/settings/hooks/settings.queries";
import {
  companyPreferencesSchema,
  type CompanyPreferencesSchema,
} from "@/features/settings/settings.schema";

const DEFAULT_VALUES: CompanyPreferencesSchema = {
  currency: "BRL",
  date_format: "DD/MM/YYYY",
  timezone: "America/Sao_Paulo",
  default_page: "/dashboard",
};

/** Formulário de preferências do sistema: carrega os valores salvos e grava as alterações. */
export function usePreferencesForm() {
  const { data: preferences } = useCompanyPreferencesQuery();
  const mutation = useSaveCompanyPreferencesMutation();

  const form = useForm<CompanyPreferencesSchema>({
    resolver: zodResolver(companyPreferencesSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const { reset } = form;

  useEffect(() => {
    if (preferences) {
      reset({
        currency: preferences.currency,
        date_format: preferences.date_format,
        timezone: preferences.timezone,
        default_page: preferences.default_page,
      });
    }
  }, [preferences, reset]);

  const onSubmit = form.handleSubmit(async (data) => {
    await mutation.mutateAsync(data);
    reset(data);
  });

  return { form, mutation, onSubmit };
}
