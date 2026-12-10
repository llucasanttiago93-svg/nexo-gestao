import { createContext } from "react";

import type { CompanyPreferences } from "@/features/settings/settings.types";

export interface SettingsContextValue {
  preferences: CompanyPreferences | null;
  isLoading: boolean;
  isError: boolean;

  currency: CompanyPreferences["currency"];
  /** Símbolo da moeda atual (ex.: "R$"). */
  currencySymbol: string;
  dateFormat: CompanyPreferences["date_format"];
  timezone: string;
  defaultPage: CompanyPreferences["default_page"];

  formatCurrency: (value: number) => string;
  formatDate: (value: string | Date) => string;
}

export const DEFAULT_PREFERENCES: Pick<
  SettingsContextValue,
  "currency" | "dateFormat" | "timezone" | "defaultPage"
> = {
  currency: "BRL",
  dateFormat: "DD/MM/YYYY",
  timezone: "America/Sao_Paulo",
  defaultPage: "/dashboard",
};

export const SettingsContext = createContext<
  SettingsContextValue | undefined
>(undefined);
