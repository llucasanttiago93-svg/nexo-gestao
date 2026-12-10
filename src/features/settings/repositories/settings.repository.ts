import { supabase } from "@/lib/supabase";

import type {
  CompanyPreferences,
  CompanyProfile,
} from "@/features/settings/settings.types";

export type CompanyProfilePayload = Omit<
  CompanyProfile,
  "id" | "created_at" | "updated_at"
>;

export type CompanyPreferencesPayload = Omit<
  CompanyPreferences,
  "id" | "created_at" | "updated_at"
>;

export async function findCompanyProfileByOrganization(
  organizationId: string,
): Promise<CompanyProfile | null> {
  const { data, error } = await supabase
    .from("company_profiles")
    .select("*")
    .eq("organization_id", organizationId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

/** Um perfil por empresa (UNIQUE organization_id, migração 018). */
export async function upsertCompanyProfile(
  payload: CompanyProfilePayload,
): Promise<CompanyProfile> {
  const { data, error } = await supabase
    .from("company_profiles")
    .upsert(payload, { onConflict: "organization_id" })
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function findCompanyPreferencesByOrganization(
  organizationId: string,
): Promise<CompanyPreferences | null> {
  const { data, error } = await supabase
    .from("company_preferences")
    .select("*")
    .eq("organization_id", organizationId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

/** Uma linha de preferências por empresa (UNIQUE organization_id, migração 018). */
export async function upsertCompanyPreferences(
  payload: CompanyPreferencesPayload,
): Promise<CompanyPreferences> {
  const { data, error } = await supabase
    .from("company_preferences")
    .upsert(payload, { onConflict: "organization_id" })
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return data;
}
