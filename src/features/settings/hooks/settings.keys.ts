export const settingsQueryKeys = {
  all: ["settings"] as const,

  companyProfile: () =>
    [...settingsQueryKeys.all, "company-profile"] as const,

  companyPreferences: () =>
    [...settingsQueryKeys.all, "company-preferences"] as const,
};
