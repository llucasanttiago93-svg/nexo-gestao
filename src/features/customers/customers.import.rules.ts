import { customerSchema } from "@/features/customers/customers.schema";
import { mapColumnsByAliases } from "@/utils/sheet-columns";

import type { CustomerInput } from "@/features/customers/customers.types";

type Field = "name" | "document" | "email" | "phone" | "mobile" | "address" | "number" | "complement"
  | "neighborhood" | "city" | "state" | "zipCode" | "stateRegistration" | "notes";

/** Nomes de coluna aceitos (sem acento, minúsculas). Inclui a exportação de contatos do Bling. */
const ALIASES: Record<Field, string[]> = {
  name: ["nome", "razao social", "cliente", "nome do cliente"],
  document: ["cnpj / cpf", "cpf/cnpj", "cpf / cnpj", "cnpj/cpf", "cpf", "cnpj", "documento"],
  email: ["e-mail", "email"],
  phone: ["telefone", "fone"],
  mobile: ["celular", "whatsapp"],
  address: ["endereco", "logradouro", "rua"],
  number: ["numero", "nro", "n"],
  complement: ["complemento"],
  neighborhood: ["bairro"],
  city: ["cidade", "municipio"],
  state: ["uf", "estado"],
  zipCode: ["cep"],
  stateRegistration: ["ie / rg", "ie", "inscricao estadual"],
  notes: ["observacoes", "observacao", "obs"],
};

export type CustomerColumns = Partial<Record<Field, number>>;

export function mapCustomerColumns(headers: string[]): CustomerColumns {
  return mapColumnsByAliases(headers, ALIASES);
}

export interface CustomerImportRow {
  line: number;
  data: CustomerInput | null;
  errors: string[];
}

const digits = (text: string) => text.replace(/\D/g, "");

/** Uma linha da planilha virando cliente. IE só vale para CNPJ (empresa contribuinte). */
export function buildCustomerRow(cells: string[], columns: CustomerColumns, line: number): CustomerImportRow {
  const get = (field: Field) => (columns[field] === undefined ? "" : (cells[columns[field] as number] ?? "").trim());
  const document = digits(get("document"));
  const stateRegistration = digits(get("stateRegistration"));
  const isCompanyWithIe = document.length === 14 && stateRegistration.length >= 2;

  const candidate: CustomerInput = {
    name: get("name"),
    email: get("email").toLowerCase(),
    phone: get("mobile") || get("phone"),
    document,
    address: get("address"),
    number: get("number"),
    complement: get("complement"),
    neighborhood: get("neighborhood"),
    city: get("city"),
    state: get("state").toUpperCase().slice(0, 2),
    zipCode: digits(get("zipCode")),
    cityCode: "",
    ieStatus: isCompanyWithIe ? "contributor" : "non_contributor",
    stateRegistration: isCompanyWithIe ? stateRegistration : "",
    creditLimit: "",
    birthDate: "",
    notes: get("notes"),
  };

  const result = customerSchema.safeParse(candidate);
  if (result.success) return { line, data: candidate, errors: [] };
  return { line, data: null, errors: [...new Set(result.error.issues.map((issue) => issue.message))] };
}

/** Todas as linhas (sem o cabeçalho); CPF/CNPJ repetido na planilha vira erro. */
export function buildCustomerRows(rows: string[][], columns: CustomerColumns): CustomerImportRow[] {
  const seen = new Set<string>();
  return rows.slice(1).map((cells, index) => {
    const row = buildCustomerRow(cells, columns, index + 2);
    const document = row.data?.document;
    if (document) {
      if (seen.has(document)) return { ...row, data: null, errors: ["CPF/CNPJ repetido na planilha."] };
      seen.add(document);
    }
    return row;
  });
}

export const CUSTOMER_SHEET_HEADER = ["Nome", "CPF/CNPJ", "IE", "E-mail", "Celular", "Endereço", "Número", "Complemento", "Bairro", "Cidade", "UF", "CEP", "Observações"];
