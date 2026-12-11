import type { CompanyProfileSchema } from "@/features/settings/settings.schema";

export interface CompanyProfile {
  id: string;
  user_id: string;
  organization_id: string;
  name: string;
  document: string | null;
  email: string | null;
  phone: string | null;
  logo_url: string | null;
  zip_code: string | null;
  address: string | null;
  number: string | null;
  complement: string | null;
  neighborhood: string | null;
  city: string | null;
  state: string | null;
  /** Código IBGE da cidade (nota fiscal). */
  city_code: string | null;
  /** Chave PIX para cobrar com "copia e cola" (migração 033). */
  pix_key: string | null;
  created_at: string;
  updated_at: string;
}

export type CompanyProfileFormData = CompanyProfileSchema;

export interface CompanyPreferences {
  id: string;
  user_id: string;
  organization_id: string;
  currency: "BRL" | "USD" | "EUR";
  date_format: "DD/MM/YYYY" | "MM/DD/YYYY" | "YYYY-MM-DD";
  timezone: string;
  default_page:
    | "/dashboard"
    | "/products"
    | "/customers"
    | "/orders"
    | "/finance";
  created_at: string;
  updated_at: string;
}

export interface CompanyPreferencesFormData {
  currency: CompanyPreferences["currency"];
  date_format: CompanyPreferences["date_format"];
  timezone: CompanyPreferences["timezone"];
  default_page: CompanyPreferences["default_page"];
}