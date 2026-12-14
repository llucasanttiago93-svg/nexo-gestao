import { parseBrazilianDecimal } from "@/utils/decimal";

import type {
  Customer,
  CustomerIeStatus,
  CustomerInput,
} from "@/features/customers/customers.types";

export interface CustomerRow {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  document: string | null;
  address: string | null;
  number: string | null;
  complement: string | null;
  neighborhood: string | null;
  city: string | null;
  state: string | null;
  zip_code: string | null;
  city_code: string | null;
  ie_status: CustomerIeStatus;
  state_registration: string | null;
  credit_limit?: number | string | null;
  birth_date?: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export type CustomerWritePayload = Omit<
  CustomerRow,
  "id" | "created_at" | "updated_at"
>;

export function mapCustomer(row: CustomerRow): Customer {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    document: row.document,
    address: row.address,
    number: row.number,
    complement: row.complement,
    neighborhood: row.neighborhood,
    city: row.city,
    state: row.state,
    zipCode: row.zip_code,
    cityCode: row.city_code ?? null,
    ieStatus: row.ie_status ?? "non_contributor",
    stateRegistration: row.state_registration ?? null,
    creditLimit: row.credit_limit == null ? null : Number(row.credit_limit),
    birthDate: row.birth_date ?? null,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function optionalText(value: string): string | null {
  return value.trim() || null;
}

/** Converte o formulário em colunas do banco (texto vazio vira `null`). */
export function toCustomerPayload(
  input: CustomerInput,
): CustomerWritePayload {
  return {
    name: input.name.trim(),
    email: optionalText(input.email),
    phone: optionalText(input.phone),
    document: optionalText(input.document),
    address: optionalText(input.address),
    number: optionalText(input.number),
    complement: optionalText(input.complement),
    neighborhood: optionalText(input.neighborhood),
    city: optionalText(input.city),
    state: optionalText(input.state),
    zip_code: optionalText(input.zipCode),
    city_code: optionalText(input.cityCode),
    ie_status: input.ieStatus,
    state_registration: input.ieStatus === "contributor" ? optionalText(input.stateRegistration) : null,
    credit_limit: input.creditLimit.trim() ? parseBrazilianDecimal(input.creditLimit) : null,
    birth_date: optionalText(input.birthDate),
    notes: optionalText(input.notes),
  };
}
