// Quem está chamando: empresa e permissão (consultas feitas com o login do usuário).

import type { SupabaseClient } from "@supabase/supabase-js";

import { ShippingError } from "./errors.ts";

export type ShippingPermission = "orders.view" | "orders.create" | "orders.edit" | "settings.edit";

const DENIED: Record<ShippingPermission, string> = {
  "orders.view": "Você não tem permissão para ver os pedidos.",
  "orders.create": "Você não tem permissão para registrar vendas.",
  "orders.edit": "Você não tem permissão para mexer no envio dos pedidos.",
  "settings.edit": "Você não tem permissão para mudar as configurações.",
};

export async function getOrganizationId(userClient: SupabaseClient): Promise<string> {
  const { data, error } = await userClient.rpc("get_user_organization_id");
  if (error || !data) {
    console.error("Erro ao identificar a empresa", error);
    throw new ShippingError("Não foi possível identificar sua empresa. Entre de novo no sistema.", 403);
  }
  return data as string;
}

export async function requirePermission(userClient: SupabaseClient, permission: ShippingPermission): Promise<void> {
  const [module, action] = permission.split(".");
  const { data, error } = await userClient.rpc("has_permission", { p_module: module, p_action: action });
  if (error || data !== true) throw new ShippingError(DENIED[permission], 403);
}
