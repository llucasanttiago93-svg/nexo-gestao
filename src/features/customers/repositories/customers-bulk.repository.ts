import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";

import { mapCustomer, type CustomerRow } from "@/features/customers/repositories/customer.mapper";

import type { Customer } from "@/features/customers/customers.types";

const CHUNK = 200;
const PAGE = 1000;

/** Clientes que já existem com estes CPF/CNPJ (documento → id). */
export async function findCustomerIdsByDocuments(organizationId: string, documents: string[]): Promise<Map<string, string>> {
  const found = new Map<string, string>();
  for (let start = 0; start < documents.length; start += CHUNK) {
    const { data, error } = await supabase
      .from("customers")
      .select("id, document")
      .eq("organization_id", organizationId)
      .in("document", documents.slice(start, start + CHUNK));

    throwIfError(error, "Não foi possível conferir os clientes já cadastrados");
    for (const row of (data ?? []) as { id: string; document: string }[]) found.set(row.document, row.id);
  }
  return found;
}

/** Todos os clientes, para exportar a planilha. */
export async function findAllCustomers(organizationId: string): Promise<Customer[]> {
  const customers: Customer[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from("customers")
      .select("*")
      .eq("organization_id", organizationId)
      .order("name")
      .range(from, from + PAGE - 1);

    throwIfError(error, "Não foi possível carregar os clientes");
    const rows = (data ?? []) as CustomerRow[];
    customers.push(...rows.map(mapCustomer));
    if (rows.length < PAGE) return customers;
  }
}
