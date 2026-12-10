import { useContext } from "react";

import { SettingsContext } from "@/features/settings/settings.context";

export function useSettings() {
  const context = useContext(SettingsContext);

  if (!context) {
    throw new Error(
      "useSettings deve ser utilizado dentro de SettingsProvider.",
    );
  }

  return context;
}
