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

/** O RLS limita a consulta aos vínculos do usuário logado. */
export async function findFirstOrganizationMember(): Promise<OrganizationMember | null> {
  const { data, error } = await supabase
    .from("organization_members")
    .select("*")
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
