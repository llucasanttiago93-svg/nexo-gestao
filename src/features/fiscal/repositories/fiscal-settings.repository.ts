import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";

import {
  FISCAL_SETTINGS_SELECT,
  mapFiscalSettings,
  toFiscalSettingsPayload,
  type FiscalSettingsRow,
} from "@/features/fiscal/repositories/fiscal-settings.mapper";

import type { FiscalSettingsInput } from "@/features/fiscal/fiscal.inputs";
import type { FiscalMarketplace, FiscalSettings } from "@/features/fiscal/fiscal.types";

export async function findFiscalSettings(organizationId: string): Promise<FiscalSettings | null> {
  const { data, error } = await supabase
    .from("fiscal_settings")
    .select(FISCAL_SETTINGS_SELECT)
    .eq("organization_id", organizationId)
    .maybeSingle();

  throwIfError(error, "Não foi possível carregar a configuração da nota fiscal");
  return data ? mapFiscalSettings(data as unknown as FiscalSettingsRow) : null;
}

/** Grava a lista de marketplaces (cria a configuração se ainda não existir). */
export async function upsertFiscalMarketplaces(organizationId: string, marketplaces: FiscalMarketplace[]): Promise<void> {
  const { error } = await supabase
    .from("fiscal_settings")
    .upsert({ organization_id: organizationId, marketplaces }, { onConflict: "organization_id" });

  throwIfError(error, "Não foi possível salvar os marketplaces");
}

/** resetProviderSync = o provedor precisa receber de novo os dados da empresa antes da próxima nota. */
export async function upsertFiscalSettings(organizationId: string, input: FiscalSettingsInput, resetProviderSync = false): Promise<FiscalSettings> {
  const values = { organization_id: organizationId, ...toFiscalSettingsPayload(input), ...(resetProviderSync ? { provider_synced_at: null } : {}) };
  const { data, error } = await supabase
    .from("fiscal_settings")
    .upsert(values, { onConflict: "organization_id" })
    .select(FISCAL_SETTINGS_SELECT)
    .single();

  throwIfError(error, "Não foi possível salvar a configuração da nota fiscal");
  return mapFiscalSettings(data as unknown as FiscalSettingsRow);
}
