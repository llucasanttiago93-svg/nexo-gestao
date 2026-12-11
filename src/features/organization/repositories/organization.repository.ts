import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";

import type {
  Organization,
  OrganizationMember,
} from "@/features/organization/organization.types";

/** O RLS limita a consulta às organizações do usuário logado. */
export async function findFirstOrganization(): Promise<Organization | null> {
  const { data, error } = await supabase
    .from("organizations")
    .select("*")
    .limit(1)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data as Organization | null;
}

/** Vínculo do próprio usuário (o RLS também mostra outros membros a quem pode ver a equipe). */
export async function findFirstOrganizationMember(userId: string): Promise<OrganizationMember | null> {
  const { data, error } = await supabase
    .from("organization_members")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data as OrganizationMember | null;
}

export async function findOrganizationIdByMember(
  userId: string,
): Promise<string | null> {
  const { data, error } = await supabase
    .from("organization_members")
    .select("organization_id")
    .eq("user_id", userId)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data?.organization_id ?? null;
}

/** Cria a empresa de quem se cadastrou sem convite (função do banco, migração 020). */
export async function createOrganizationForCurrentUser(
  name: string,
  document: string | null,
): Promise<string> {
  const { data, error } = await supabase.rpc("create_my_organization", {
    p_name: name,
    p_document: document,
  });

  throwIfError(error, "Não foi possível criar a empresa");

  return data as string;
}
