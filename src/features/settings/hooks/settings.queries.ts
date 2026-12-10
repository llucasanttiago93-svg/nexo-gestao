import { useQuery } from "@tanstack/react-query";

import { settingsQueryKeys } from "@/features/settings/hooks/settings.keys";
import {
  getCompanyPreferences,
  getCompanyProfile,
} from "@/features/settings/services/settings.service";

export function useCompanyProfileQuery() {
  return useQuery({
    queryKey: settingsQueryKeys.companyProfile(),
    queryFn: getCompanyProfile,
  });
}

export function useCompanyPreferencesQuery() {
  return useQuery({
    queryKey: settingsQueryKeys.companyPreferences(),
    queryFn: getCompanyPreferences,
  });
}
