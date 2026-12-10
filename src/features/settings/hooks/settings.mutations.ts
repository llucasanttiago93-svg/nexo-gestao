import { useMutation } from "@tanstack/react-query";

import { queryClient } from "@/lib/queryClient";

import { settingsQueryKeys } from "@/features/settings/hooks/settings.keys";
import {
  saveCompanyPreferences,
  saveCompanyProfile,
} from "@/features/settings/services/settings.service";

import type {
  CompanyPreferencesFormData,
  CompanyProfileFormData,
} from "@/features/settings/settings.types";

export function useSaveCompanyProfileMutation() {
  return useMutation({
    mutationFn: (data: CompanyProfileFormData) =>
      saveCompanyProfile(data),

    onSuccess: async (data) => {
      const queryKey = settingsQueryKeys.companyProfile();

      queryClient.setQueryData(queryKey, data);
      await queryClient.invalidateQueries({ queryKey });
    },
  });
}

export function useSaveCompanyPreferencesMutation() {
  return useMutation({
    mutationFn: (data: CompanyPreferencesFormData) =>
      saveCompanyPreferences(data),

    onSuccess: async (data) => {
      const queryKey = settingsQueryKeys.companyPreferences();

      queryClient.setQueryData(queryKey, data);
      await queryClient.invalidateQueries({ queryKey });
    },
  });
}
