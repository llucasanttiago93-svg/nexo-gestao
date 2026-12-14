import { getCurrentUserId } from "@/features/auth/services/current-user.service";
import { CUSTOMER_SHEET_HEADER, type CustomerImportRow } from "@/features/customers/customers.import.rules";
import { toCustomerPayload } from "@/features/customers/repositories/customer.mapper";
import { findAllCustomers, findCustomerIdsByDocuments } from "@/features/customers/repositories/customers-bulk.repository";
import { insertCustomer, updateCustomerById } from "@/features/customers/repositories/customers.repository";
import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { toCsv } from "@/utils/csv";
import { getErrorMessage } from "@/utils/errors";

import type { CustomerInput } from "@/features/customers/customers.types";

export interface CustomerImportResult {
  created: number;
  updated: number;
  failed: { line: number; message: string }[];
}

/**
 * Na atualização pela planilha, o que a planilha não traz fica como está:
 * limite de fiado (não vem na planilha) e código IBGE da cidade quando vazio.
 */
function toImportUpdatePayload(data: CustomerInput) {
  const payload: Partial<ReturnType<typeof toCustomerPayload>> = toCustomerPayload(data);
  delete payload.credit_limit;
  if (!payload.city_code) delete payload.city_code;
  return payload;
}

/** Importa clientes: CPF/CNPJ que já existe atualiza o cadastro; o resto vira cliente novo. */
export async function importCustomers(rows: CustomerImportRow[], onProgress?: (done: number) => void): Promise<CustomerImportResult> {
  const owner = { userId: await getCurrentUserId(), organizationId: await getCurrentOrganizationId() };
  const valid = rows.filter((row): row is CustomerImportRow & { data: CustomerInput } => row.data !== null);
  const existing = await findCustomerIdsByDocuments(owner.organizationId, valid.map((row) => row.data.document).filter(Boolean));
  const result: CustomerImportResult = { created: 0, updated: 0, failed: [] };

  for (const [index, row] of valid.entries()) {
    try {
      const existingId = row.data.document ? existing.get(row.data.document) : undefined;
      if (existingId) {
        await updateCustomerById(owner.organizationId, existingId, toImportUpdatePayload(row.data));
        result.updated += 1;
      } else {
        await insertCustomer(owner, toCustomerPayload(row.data));
        result.created += 1;
      }
    } catch (error) {
      result.failed.push({ line: row.line, message: getErrorMessage(error, "Não foi possível salvar este cliente.") });
    }
    onProgress?.(index + 1);
  }
  return result;
}

/** Planilha com todos os clientes (abre no Excel e volta na importação). */
export async function buildCustomersSheet(): Promise<string> {
  const customers = await findAllCustomers(await getCurrentOrganizationId());
  return toCsv([
    CUSTOMER_SHEET_HEADER,
    ...customers.map((customer) => [
      customer.name, customer.document, customer.stateRegistration, customer.email, customer.phone, customer.address, customer.number,
      customer.complement, customer.neighborhood, customer.city, customer.state, customer.zipCode, customer.notes,
    ]),
  ]);
}
