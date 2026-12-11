// Quem está chamando: empresa e permissão (consultas feitas com o login do usuário).

import type { SupabaseClient } from "@supabase/supabase-js";

import { FiscalError } from "./errors.ts";

export type InvoiceAction = "view" | "create" | "cancel" | "edit";

const DENIED: Record<InvoiceAction, string> = {
  view: "Você não tem permissão para ver notas fiscais.",
  create: "Você não tem permissão para emitir notas fiscais.",
  cancel: "Você não tem permissão para cancelar notas fiscais.",
  edit: "Você não tem permissão para configurar a nota fiscal.",
};

export async function getOrganizationId(userClient: SupabaseClient): Promise<string> {
  const { data, error } = await userClient.rpc("get_user_organization_id");
  if (error || !data) {
    console.error("Erro ao identificar a empresa", error);
    throw new FiscalError("Não foi possível identificar sua empresa. Entre de novo no sistema.", 403);
  }
  return data as string;
}

export async function requirePermission(userClient: SupabaseClient, action: InvoiceAction): Promise<void> {
  const { data, error } = await userClient.rpc("has_permission", { p_module: "invoices", p_action: action });
  if (error || data !== true) throw new FiscalError(DENIED[action], 403);
}
