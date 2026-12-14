import type { FiscalIssuer } from "@/features/fiscal/fiscal.draft.types";
import type { FiscalSettingsInput } from "@/features/fiscal/fiscal.inputs";
import type { FiscalSettings } from "@/features/fiscal/fiscal.types";

/** Dados da empresa vindos do perfil (Configurações). */
export interface CompanyData {
  name: string;
  document: string | null;
  phone: string | null;
  zipCode: string | null;
  street: string | null;
  number: string | null;
  complement: string | null;
  district: string | null;
  city: string | null;
  state: string | null;
  cityCode: string | null;
}

const EMPTY_COMPANY: Record<keyof CompanyData, string> = {
  name: "",
  document: "",
  phone: "",
  zipCode: "",
  street: "",
  number: "",
  complement: "",
  district: "",
  city: "",
  state: "",
  cityCode: "",
};

/** Perfil com texto vazio no lugar de campos não preenchidos. */
function companyText(company: CompanyData | null): Record<keyof CompanyData, string> {
  const entries = Object.entries(company ?? {}).map(([key, value]) => [key, value ?? ""]);
  return { ...EMPTY_COMPANY, ...Object.fromEntries(entries) };
}

/** Junta o perfil da empresa e a configuração fiscal no emitente da nota. */
export function buildIssuer(settings: FiscalSettings, company: CompanyData | null): FiscalIssuer {
  const data = companyText(company);

  return {
    cnpj: data.document,
    legalName: settings.legalName.trim() || data.name,
    tradeName: data.name,
    stateRegistration: settings.stateRegistration,
    municipalRegistration: settings.municipalRegistration,
    cnae: settings.cnae,
    regime: settings.taxRegime,
    address: {
      street: data.street,
      number: data.number,
      complement: data.complement,
      district: data.district,
      cityCode: data.cityCode,
      city: data.city,
      state: data.state.toUpperCase(),
      zipCode: data.zipCode,
    },
    phone: data.phone,
    additionalInfo: settings.additionalInfo,
    icmsRate: settings.icmsRate,
    simplesCreditRate: settings.simplesCreditRate,
    pisRate: settings.pisRate,
    cofinsRate: settings.cofinsRate,
  };
}

/** Configuração inicial para quem ainda não configurou a nota fiscal. */
export function defaultFiscalSettings(): FiscalSettings {
  return {
    id: null,
    taxRegime: "simples",
    legalName: "",
    stateRegistration: "",
    municipalRegistration: "",
    cnae: "",
    environment: "homologation",
    provider: "dotcompany",
    nfeSeries: 1,
    nfeNextNumber: 1,
    nfceSeries: 1,
    nfceNextNumber: 1,
    testNfeNextNumber: 1,
    testNfceNextNumber: 1,
    nfceCscId: "",
    icmsRate: 0,
    simplesCreditRate: 0,
    pisRate: null,
    cofinsRate: null,
    additionalInfo: "",
    certificateExpiresAt: null,
    certificateHolder: null,
    providerAccount: null,
    providerSyncedAt: null,
    marketplaces: [],
  };
}

const SYNCED_FIELDS = [
  "taxRegime", "legalName", "stateRegistration", "municipalRegistration", "cnae",
  "environment", "nfeSeries", "nfeNextNumber", "nfceSeries", "nfceNextNumber",
] as const;

/**
 * Notas de verdade com a chave de teste da Dotcompany não saem: avisa já ao salvar.
 * (O texto da conta vem do servidor: "Chave de teste terminada em ...".)
 */
export function getEnvironmentKeyProblem(settings: Pick<FiscalSettings, "provider" | "providerAccount">, environment: FiscalSettingsInput["environment"]): string | null {
  const testKey = settings.provider === "dotcompany" && Boolean(settings.providerAccount?.includes("de teste"));
  return environment === "production" && testKey
    ? "Para emitir notas de verdade, troque a chave de teste pela chave de produção da Dotcompany (começa com dc_live_) na etapa 3. Depois mude para \"Notas de verdade\"."
    : null;
}

/** true = mudou algo que o provedor precisa saber (dados da empresa, ambiente ou numeração). */
export function needsProviderResync(previous: FiscalSettings, input: FiscalSettingsInput): boolean {
  return SYNCED_FIELDS.some((field) => String(previous[field]).trim() !== String(input[field]).trim());
}

const DAY = 24 * 60 * 60 * 1000;

/** Situação do certificado digital: vencido, vencendo (30 dias) ou em dia. */
export function getCertificateState(expiresAt: string | null, now = new Date()): "missing" | "expired" | "expiring" | "ok" {
  if (!expiresAt) return "missing";
  const remaining = new Date(expiresAt).getTime() - now.getTime();
  if (Number.isNaN(remaining)) return "missing";
  if (remaining < 0) return "expired";
  return remaining < 30 * DAY ? "expiring" : "ok";
}

/** Próximo número que será usado, conforme o ambiente. */
export function getNextNumber(settings: FiscalSettings, model: "nfe" | "nfce"): number {
  if (settings.environment === "production") return model === "nfe" ? settings.nfeNextNumber : settings.nfceNextNumber;
  return model === "nfe" ? settings.testNfeNextNumber : settings.testNfceNextNumber;
}
