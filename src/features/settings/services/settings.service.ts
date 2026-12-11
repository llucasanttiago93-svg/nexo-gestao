import { getCurrentUserId } from "@/features/auth/services/current-user.service";
import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { normalizePixKey } from "@/utils/pix";
import {
  findCompanyPreferencesByOrganization,
  findCompanyProfileByOrganization,
  upsertCompanyPreferences,
  upsertCompanyProfile,
} from "@/features/settings/repositories/settings.repository";

import type {
  CompanyPreferences,
  CompanyProfile,
} from "@/features/settings/settings.types";
import type {
  CompanyPreferencesSchema,
  CompanyProfileSchema,
} from "@/features/settings/settings.schema";

/** Remove espaços e transforma texto vazio em `null`. */
function optionalText(value: string | undefined): string | null {
  return value?.trim() || null;
}

export async function getCompanyProfile(): Promise<CompanyProfile | null> {
  return findCompanyProfileByOrganization(await getCurrentOrganizationId());
}

export async function saveCompanyProfile(
  formData: CompanyProfileSchema,
): Promise<CompanyProfile> {
  const userId = await getCurrentUserId();
  const organizationId = await getCurrentOrganizationId();

  // user_id registra quem salvou por último; a linha é da empresa.
  return upsertCompanyProfile({
    user_id: userId,
    organization_id: organizationId,
    name: formData.name.trim(),
    document: optionalText(formData.document),
    email: optionalText(formData.email),
    phone: optionalText(formData.phone),
    logo_url: optionalText(formData.logo_url),
    zip_code: optionalText(formData.zip_code),
    address: optionalText(formData.address),
    number: optionalText(formData.number),
    complement: optionalText(formData.complement),
    neighborhood: optionalText(formData.neighborhood),
    city: optionalText(formData.city),
    state: formData.state?.trim().toUpperCase() || null,
    city_code: optionalText(formData.city_code),
    pix_key: normalizePixKey(formData.pix_key ?? "")?.key ?? null,
  });
}

export async function getCompanyPreferences(): Promise<CompanyPreferences | null> {
  return findCompanyPreferencesByOrganization(await getCurrentOrganizationId());
}

export async function saveCompanyPreferences(
  formData: CompanyPreferencesSchema,
): Promise<CompanyPreferences> {
  const userId = await getCurrentUserId();
  const organizationId = await getCurrentOrganizationId();

  return upsertCompanyPreferences({
    user_id: userId,
    organization_id: organizationId,
    currency: formData.currency,
    date_format: formData.date_format,
    timezone: formData.timezone,
    default_page: formData.default_page,
  });
}
