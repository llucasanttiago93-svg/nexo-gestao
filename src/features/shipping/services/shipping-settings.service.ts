import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { invokeShippingFunction } from "@/features/shipping/repositories/shipping-function.repository";
import { findShippingSettings, saveShippingPreferences } from "@/features/shipping/repositories/shipping-settings.repository";
import { getPreferencesProblem } from "@/features/shipping/shipping.rules";

import type { CorreiosConnectInput, ShippingPreferencesInput } from "@/features/shipping/shipping.inputs";
import type { ShippingSettings } from "@/features/shipping/shipping.types";

export async function getShippingSettings(): Promise<ShippingSettings> {
  return findShippingSettings(await getCurrentOrganizationId());
}

/** Testa o acesso nos Correios e guarda (o código de acesso fica só no servidor, cifrado). */
export async function connectCorreios(input: CorreiosConnectInput): Promise<void> {
  await invokeShippingFunction("connect-correios", { ...input });
}

export async function updateShippingPreferences(input: ShippingPreferencesInput): Promise<void> {
  const problem = getPreferencesProblem(input);
  if (problem) throw new Error(problem);
  await saveShippingPreferences(await getCurrentOrganizationId(), input);
}
