import type {
  Supplier,
  SupplierInput,
} from "@/features/suppliers/suppliers.types";

export interface SupplierRow {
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
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export type SupplierWritePayload = Omit<
  SupplierRow,
  "id" | "created_at" | "updated_at"
>;

export function mapSupplier(row: SupplierRow): Supplier {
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
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function optionalText(value: string): string | null {
  return value.trim() || null;
}

/** Converte o formulário em colunas do banco (texto vazio vira `null`). */
export function toSupplierPayload(
  input: SupplierInput,
): SupplierWritePayload {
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
    notes: optionalText(input.notes),
  };
}
