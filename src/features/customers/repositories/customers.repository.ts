import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";

import {
  mapCustomer,
  type CustomerRow,
  type CustomerWritePayload,
} from "@/features/customers/repositories/customer.mapper";

import type { Customer } from "@/features/customers/customers.types";
import type { PageWindow } from "@/utils/pagination";

interface CustomerOwner {
  userId: string;
  organizationId: string;
}

/** Escapa caracteres especiais usados no filtro `.or()` do PostgREST. */
function escapeSearch(search: string): string {
  return search
    .replace(/\\/g, "\\\\")
    .replace(/%/g, "\\%")
    .replace(/,/g, "\\,");
}

export async function findCustomersPage(
  organizationId: string,
  window: PageWindow,
  search?: string,
): Promise<{ customers: Customer[]; total: number }> {
  let query = supabase
    .from("customers")
    .select("*", { count: "exact" })
    .eq("organization_id", organizationId)
    .order("created_at", { ascending: false })
    .range(window.from, window.to);

  if (search) {
    const term = escapeSearch(search);

    query = query.or(
      `name.ilike.%${term}%,email.ilike.%${term}%,phone.ilike.%${term}%,document.ilike.%${term}%`,
    );
  }

  const { data, error, count } = await query;

  throwIfError(error, "Não foi possível carregar os clientes");

  return {
    customers: ((data ?? []) as CustomerRow[]).map(mapCustomer),
    total: count ?? 0,
  };
}

export async function findCustomerById(
  organizationId: string,
  customerId: string,
): Promise<Customer> {
  const { data, error } = await supabase
    .from("customers")
    .select("*")
    .eq("id", customerId)
    .eq("organization_id", organizationId)
    .single();

  throwIfError(error, "Não foi possível carregar o cliente");

  return mapCustomer(data as CustomerRow);
}

export async function insertCustomer(
  owner: CustomerOwner,
  payload: CustomerWritePayload,
): Promise<Customer> {
  const { data, error } = await supabase
    .from("customers")
    .insert({
      user_id: owner.userId,
      organization_id: owner.organizationId,
      ...payload,
    })
    .select("*")
    .single();

  throwIfError(error, "Não foi possível cadastrar o cliente");

  return mapCustomer(data as CustomerRow);
}

export async function updateCustomerById(
  organizationId: string,
  customerId: string,
  payload: Partial<CustomerWritePayload>,
): Promise<Customer> {
  const { data, error } = await supabase
    .from("customers")
    .update({
      ...payload,
      updated_at: new Date().toISOString(),
    })
    .eq("id", customerId)
    .eq("organization_id", organizationId)
    .select("*")
    .single();

  throwIfError(error, "Não foi possível atualizar o cliente");

  return mapCustomer(data as CustomerRow);
}

export async function deleteCustomerById(
  organizationId: string,
  customerId: string,
): Promise<void> {
  const { error } = await supabase
    .from("customers")
    .delete()
    .eq("id", customerId)
    .eq("organization_id", organizationId);

  throwIfError(error, "Não foi possível excluir o cliente");
}

export async function countCustomerOrders(
  organizationId: string,
  customerId: string,
): Promise<number> {
  const { count, error } = await supabase
    .from("orders")
    .select("id", { count: "exact", head: true })
    .eq("customer_id", customerId)
    .eq("organization_id", organizationId);

  throwIfError(error, "Não foi possível verificar os pedidos do cliente");

  return count ?? 0;
}
