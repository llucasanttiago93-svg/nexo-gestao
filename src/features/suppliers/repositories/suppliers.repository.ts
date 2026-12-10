import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";

import {
  mapSupplier,
  type SupplierRow,
  type SupplierWritePayload,
} from "@/features/suppliers/repositories/supplier.mapper";

import type { Supplier } from "@/features/suppliers/suppliers.types";
import type { PageWindow } from "@/utils/pagination";

interface SupplierOwner {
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

export async function findSuppliersPage(
  organizationId: string,
  window: PageWindow,
  search?: string,
): Promise<{ suppliers: Supplier[]; total: number }> {
  let query = supabase
    .from("suppliers")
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

  throwIfError(error, "Não foi possível carregar os fornecedores");

  return {
    suppliers: ((data ?? []) as SupplierRow[]).map(mapSupplier),
    total: count ?? 0,
  };
}

export async function findSupplierById(
  organizationId: string,
  supplierId: string,
): Promise<Supplier> {
  const { data, error } = await supabase
    .from("suppliers")
    .select("*")
    .eq("id", supplierId)
    .eq("organization_id", organizationId)
    .single();

  throwIfError(error, "Não foi possível carregar o fornecedor");

  return mapSupplier(data as SupplierRow);
}

export async function insertSupplier(
  owner: SupplierOwner,
  payload: SupplierWritePayload,
): Promise<Supplier> {
  const { data, error } = await supabase
    .from("suppliers")
    .insert({
      user_id: owner.userId,
      organization_id: owner.organizationId,
      ...payload,
    })
    .select("*")
    .single();

  throwIfError(error, "Não foi possível cadastrar o fornecedor");

  return mapSupplier(data as SupplierRow);
}

export async function updateSupplierById(
  organizationId: string,
  supplierId: string,
  payload: SupplierWritePayload,
): Promise<Supplier> {
  const { data, error } = await supabase
    .from("suppliers")
    .update({
      ...payload,
      updated_at: new Date().toISOString(),
    })
    .eq("id", supplierId)
    .eq("organization_id", organizationId)
    .select("*")
    .single();

  throwIfError(error, "Não foi possível atualizar o fornecedor");

  return mapSupplier(data as SupplierRow);
}

export async function deleteSupplierById(
  organizationId: string,
  supplierId: string,
): Promise<void> {
  const { error } = await supabase
    .from("suppliers")
    .delete()
    .eq("id", supplierId)
    .eq("organization_id", organizationId);

  throwIfError(error, "Não foi possível excluir o fornecedor");
}
