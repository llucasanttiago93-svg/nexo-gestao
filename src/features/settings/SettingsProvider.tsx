import { useMemo, type PropsWithChildren } from "react";

import { useCompanyPreferencesQuery } from "@/features/settings/hooks/settings.queries";
import {
  DEFAULT_PREFERENCES,
  SettingsContext,
  type SettingsContextValue,
} from "@/features/settings/settings.context";
import {
  formatCurrencyValue,
  formatDateValue,
  getCurrencySymbol,
} from "@/features/settings/services/settings.format.service";

export function SettingsProvider({ children }: PropsWithChildren) {
  const { data, isLoading, isError } = useCompanyPreferencesQuery();

  const preferences = data ?? null;
  const currency = preferences?.currency ?? DEFAULT_PREFERENCES.currency;
  const dateFormat =
    preferences?.date_format ?? DEFAULT_PREFERENCES.dateFormat;
  const timezone = preferences?.timezone ?? DEFAULT_PREFERENCES.timezone;
  const defaultPage =
    preferences?.default_page ?? DEFAULT_PREFERENCES.defaultPage;

  const value = useMemo<SettingsContextValue>(
    () => ({
      preferences,
      isLoading,
      isError,
      currency,
      currencySymbol: getCurrencySymbol(currency),
      dateFormat,
      timezone,
      defaultPage,
      formatCurrency: (amount: number) =>
        formatCurrencyValue(amount, currency),
      formatDate: (date: string | Date) =>
        formatDateValue(date, dateFormat, timezone),
    }),
    [
      preferences,
      isLoading,
      isError,
      currency,
      dateFormat,
      timezone,
      defaultPage,
    ],
  );

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}
