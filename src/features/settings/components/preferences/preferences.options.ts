import type { CompanyPreferencesSchema } from "@/features/settings/settings.schema";

export interface PreferenceOption {
  value: string;
  label: string;
}

export interface PreferenceSelectConfig {
  name: keyof CompanyPreferencesSchema;
  label: string;
  options: PreferenceOption[];
}

export const PREFERENCE_SELECTS: PreferenceSelectConfig[] = [
  {
    name: "currency",
    label: "Moeda",
    options: [
      { value: "BRL", label: "Real brasileiro (R$)" },
      { value: "USD", label: "Dólar americano (US$)" },
      { value: "EUR", label: "Euro (€)" },
    ],
  },
  {
    name: "date_format",
    label: "Formato de data",
    options: [
      { value: "DD/MM/YYYY", label: "DD/MM/AAAA" },
      { value: "MM/DD/YYYY", label: "MM/DD/AAAA" },
      { value: "YYYY-MM-DD", label: "AAAA-MM-DD" },
    ],
  },
  {
    name: "timezone",
    label: "Fuso horário",
    options: [
      { value: "America/Sao_Paulo", label: "São Paulo (GMT-3)" },
      { value: "America/New_York", label: "Nova York (GMT-4/-5)" },
      { value: "America/Los_Angeles", label: "Los Angeles (GMT-7/-8)" },
      { value: "Europe/London", label: "Londres (GMT+0/+1)" },
      { value: "Europe/Lisbon", label: "Lisboa (GMT+0/+1)" },
    ],
  },
  {
    name: "default_page",
    label: "Página inicial",
    options: [
      { value: "/dashboard", label: "Dashboard" },
      { value: "/products", label: "Produtos" },
      { value: "/customers", label: "Clientes" },
      { value: "/orders", label: "Pedidos" },
      { value: "/finance", label: "Financeiro" },
    ],
  },
];
