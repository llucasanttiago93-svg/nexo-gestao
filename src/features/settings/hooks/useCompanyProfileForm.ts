import { useCallback, useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { useCepAutofill } from "@/hooks/useCepAutofill";
import { useSaveCompanyProfileMutation } from "@/features/settings/hooks/settings.mutations";
import { useCompanyProfileQuery } from "@/features/settings/hooks/settings.queries";
import {
  companyProfileSchema,
  type CompanyProfileSchema,
} from "@/features/settings/settings.schema";

import type { CompanyProfile } from "@/features/settings/settings.types";
import type { CepAddress } from "@/lib/viacep";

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
  city_code: "",
  pix_key: "",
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
    city_code: profile.city_code ?? "",
    pix_key: profile.pix_key ?? "",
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

  const { reset, setValue, getValues, control } = form;

  const fillAddress = useCallback(
    (address: CepAddress) => {
      const options = { shouldDirty: true };
      setValue("city_code", address.cityCode, options);
      setValue("city", address.city, options);
      setValue("state", address.state, options);
      if (!getValues("address")) setValue("address", address.street, options);
      if (!getValues("neighborhood")) setValue("neighborhood", address.district, options);
    },
    [setValue, getValues],
  );

  const zipCode = useWatch({ control, name: "zip_code" });
  useCepAutofill(zipCode, fillAddress);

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
