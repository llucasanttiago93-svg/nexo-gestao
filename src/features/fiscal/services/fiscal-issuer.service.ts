import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { getCompanyProfile } from "@/features/settings/services/settings.service";
import { buildIssuer, defaultFiscalSettings, type CompanyData } from "@/features/fiscal/fiscal.issuer.rules";
import { findFiscalSettings } from "@/features/fiscal/repositories/fiscal-settings.repository";

import type { FiscalIssuer } from "@/features/fiscal/fiscal.draft.types";
import type { FiscalSettings } from "@/features/fiscal/fiscal.types";

/** Configuração salva ou a inicial (ainda não configurada). */
export async function getFiscalSettings(): Promise<FiscalSettings> {
  return (await findFiscalSettings(await getCurrentOrganizationId())) ?? defaultFiscalSettings();
}

async function getCompanyData(): Promise<CompanyData | null> {
  const profile = await getCompanyProfile();
  if (!profile) return null;

  return {
    name: profile.name,
    document: profile.document,
    phone: profile.phone,
    zipCode: profile.zip_code,
    street: profile.address,
    number: profile.number,
    complement: profile.complement,
    district: profile.neighborhood,
    city: profile.city,
    state: profile.state,
    cityCode: profile.city_code ?? null,
  };
}

/** Empresa emissora: configuração fiscal + perfil da empresa. */
export async function getIssuer(): Promise<{ settings: FiscalSettings; issuer: FiscalIssuer }> {
  const [settings, company] = await Promise.all([getFiscalSettings(), getCompanyData()]);
  return { settings, issuer: buildIssuer(settings, company) };
}
