import type { FiscalSettingsInput } from "@/features/fiscal/fiscal.inputs";
import type { FiscalEnvironment, FiscalMarketplace, FiscalProviderName, FiscalSettings, TaxRegime } from "@/features/fiscal/fiscal.types";

type Numeric = number | string;

export interface FiscalSettingsRow {
  id: string;
  tax_regime: TaxRegime;
  legal_name: string | null;
  state_registration: string | null;
  municipal_registration: string | null;
  cnae: string | null;
  environment: FiscalEnvironment;
  provider: FiscalProviderName;
  nfe_series: number;
  nfe_next_number: number;
  nfce_series: number;
  nfce_next_number: number;
  test_nfe_next_number: number;
  test_nfce_next_number: number;
  nfce_csc_id: string | null;
  icms_rate: Numeric;
  simples_credit_rate: Numeric;
  pis_rate: Numeric | null;
  cofins_rate: Numeric | null;
  additional_info: string | null;
  certificate_expires_at: string | null;
  certificate_holder: string | null;
  provider_account: string | null;
  provider_synced_at: string | null;
  marketplaces: unknown;
}

export const FISCAL_SETTINGS_SELECT = `
  id, tax_regime, legal_name, state_registration, municipal_registration, cnae, environment, provider,
  nfe_series, nfe_next_number, nfce_series, nfce_next_number, test_nfe_next_number, test_nfce_next_number,
  nfce_csc_id, icms_rate, simples_credit_rate, pis_rate, cofins_rate, additional_info,
  certificate_expires_at, certificate_holder, provider_account, provider_synced_at, marketplaces
`;

const asText = (value: unknown) => (typeof value === "string" ? value : "");

/** Lista guardada em jsonb: ignora o que vier fora do formato. */
export function mapMarketplaces(value: unknown): FiscalMarketplace[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (item ?? {}) as Record<string, unknown>)
    .map((item) => ({ id: asText(item.id), name: asText(item.name), cnpj: asText(item.cnpj), sellerId: asText(item.sellerId) }))
    .filter((item) => item.id && item.name);
}

const optionalNumber = (value: Numeric | null) => (value === null || value === "" ? null : Number(value));

export function mapFiscalSettings(row: FiscalSettingsRow): FiscalSettings {
  return {
    id: row.id,
    taxRegime: row.tax_regime,
    legalName: row.legal_name ?? "",
    stateRegistration: row.state_registration ?? "",
    municipalRegistration: row.municipal_registration ?? "",
    cnae: row.cnae ?? "",
    environment: row.environment,
    provider: row.provider,
    nfeSeries: row.nfe_series,
    nfeNextNumber: row.nfe_next_number,
    nfceSeries: row.nfce_series,
    nfceNextNumber: row.nfce_next_number,
    testNfeNextNumber: row.test_nfe_next_number,
    testNfceNextNumber: row.test_nfce_next_number,
    nfceCscId: row.nfce_csc_id ?? "",
    icmsRate: Number(row.icms_rate),
    simplesCreditRate: Number(row.simples_credit_rate),
    pisRate: optionalNumber(row.pis_rate),
    cofinsRate: optionalNumber(row.cofins_rate),
    additionalInfo: row.additional_info ?? "",
    certificateExpiresAt: row.certificate_expires_at,
    certificateHolder: row.certificate_holder,
    providerAccount: row.provider_account,
    providerSyncedAt: row.provider_synced_at,
    marketplaces: mapMarketplaces(row.marketplaces),
  };
}

const textOrNull = (value: string) => value.trim() || null;
const digitsOrNull = (value: string) => value.replace(/\D/g, "") || null;

/** Formulário → colunas (só o que a pessoa pode mudar). */
export function toFiscalSettingsPayload(input: FiscalSettingsInput) {
  return {
    tax_regime: input.taxRegime,
    legal_name: textOrNull(input.legalName),
    state_registration: digitsOrNull(input.stateRegistration),
    municipal_registration: digitsOrNull(input.municipalRegistration),
    cnae: digitsOrNull(input.cnae),
    environment: input.environment,
    nfe_series: input.nfeSeries,
    nfe_next_number: input.nfeNextNumber,
    nfce_series: input.nfceSeries,
    nfce_next_number: input.nfceNextNumber,
    icms_rate: input.icmsRate,
    simples_credit_rate: input.simplesCreditRate,
    pis_rate: input.pisRate,
    cofins_rate: input.cofinsRate,
    additional_info: textOrNull(input.additionalInfo),
  };
}
