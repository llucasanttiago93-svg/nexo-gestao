import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { useSaveCompanyProfileMutation } from "@/features/settings/hooks/settings.mutations";
import { useCompanyProfileQuery } from "@/features/settings/hooks/settings.queries";
import {
  companyProfileSchema,
  type CompanyProfileSchema,
} from "@/features/settings/settings.schema";

import type { CompanyProfile } from "@/features/settings/settings.types";

const EMPTY_PROFILE: CompanyProfileSchema = {
  name: "",
  document: "",
  email: "",
  phone: "",
  logo_url: "",
  zip_code: "",
  address: "",
  number: "",
  complement: "",
  neighborhood: "",
  city: "",
  state: "",
};

function toFormValues(profile: CompanyProfile): CompanyProfileSchema {
  return {
    name: profile.name ?? "",
    document: profile.document ?? "",
    email: profile.email ?? "",
    phone: profile.phone ?? "",
    logo_url: profile.logo_url ?? "",
    zip_code: profile.zip_code ?? "",
    address: profile.address ?? "",
    number: profile.number ?? "",
    complement: profile.complement ?? "",
    neighborhood: profile.neighborhood ?? "",
    city: profile.city ?? "",
    state: profile.state ?? "",
  };
}

/** Formulário do perfil da empresa: carrega os dados salvos e grava as alterações. */
export function useCompanyProfileForm() {
  const { data: profile } = useCompanyProfileQuery();
  const mutation = useSaveCompanyProfileMutation();

  const form = useForm<CompanyProfileSchema>({
    resolver: zodResolver(companyProfileSchema),
    defaultValues: EMPTY_PROFILE,
  });

  const { reset } = form;

  useEffect(() => {
    if (profile) {
      reset(toFormValues(profile));
    }
  }, [profile, reset]);

  const onSubmit = form.handleSubmit(async (data) => {
    await mutation.mutateAsync(data);
    reset(data);
  });

  return { form, mutation, onSubmit };
}
