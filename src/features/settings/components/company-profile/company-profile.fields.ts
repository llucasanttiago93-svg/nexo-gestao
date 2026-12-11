import type { CompanyProfileSchema } from "@/features/settings/settings.schema";

export interface ProfileField {
  name: keyof CompanyProfileSchema;
  label: string;
  placeholder: string;
  type?: string;
  helperText?: string;
  maxLength?: number;
  /** Classe extra do container (ex.: ocupar duas colunas). */
  wrapperClassName?: string;
}

export const COMPANY_DATA_FIELDS: ProfileField[] = [
  { name: "name", label: "Nome da empresa *", placeholder: "Ex.: Nexo Gestão" },
  { name: "document", label: "CNPJ / CPF", placeholder: "00.000.000/0000-00" },
  {
    name: "email",
    type: "email",
    label: "E-mail",
    placeholder: "contato@empresa.com.br",
  },
  { name: "phone", label: "Telefone", placeholder: "(11) 99999-9999" },
  {
    name: "logo_url",
    label: "URL da logo",
    placeholder: "https://...",
    helperText: "Opcional. Informe uma URL pública.",
  },
];

export const COMPANY_PAYMENT_FIELDS: ProfileField[] = [
  {
    name: "pix_key",
    label: "Chave PIX",
    placeholder: "CPF, CNPJ, e-mail, celular ou chave aleatória",
    helperText: "Usada para gerar o PIX copia e cola com o valor da venda. Celular: comece com +55 (ex.: +5511999998888).",
    wrapperClassName: "md:col-span-2",
  },
];

export const COMPANY_ADDRESS_FIELDS: ProfileField[] = [
  { name: "zip_code", label: "CEP", placeholder: "00000-000" },
  {
    name: "address",
    label: "Endereço",
    placeholder: "Rua, avenida...",
    wrapperClassName: "md:col-span-2",
  },
  { name: "number", label: "Número", placeholder: "123" },
  { name: "complement", label: "Complemento", placeholder: "Sala, conjunto..." },
  { name: "neighborhood", label: "Bairro", placeholder: "Centro" },
  { name: "city", label: "Cidade", placeholder: "São Paulo" },
  { name: "state", label: "Estado", placeholder: "SP", maxLength: 2 },
  {
    name: "city_code",
    label: "Código IBGE da cidade",
    placeholder: "Preenchido pelo CEP",
    helperText: "Preenchido sozinho pelo CEP. A nota fiscal precisa dele.",
    maxLength: 7,
  },
];
