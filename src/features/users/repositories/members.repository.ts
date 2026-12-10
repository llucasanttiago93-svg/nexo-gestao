import { supabase } from "@/lib/supabase";

import {
  mapOrganizationUser,
  type OrganizationMemberRow,
} from "@/features/users/repositories/users.mapper";

import type { OrganizationUser } from "@/features/users/users.types";

export async function findOrganizationMembers(
  organizationId: string,
): Promise<OrganizationUser[]> {
  const { data, error } = await supabase
    .from("organization_members")
    .select(
      `
        user_id,
        organization_id,
        role_id,
        created_at,
        role:roles (
          id,
          name,
          slug,
          description,
          is_system
        )
      `,
    )
    .eq("organization_id", organizationId)
    .order("created_at", { ascending: true });

  if (error) {
    throw error;
  }

  return ((data ?? []) as unknown as OrganizationMemberRow[]).map(
    mapOrganizationUser,
  );
}

export async function updateMemberRole(
  organizationId: string,
  userId: string,
  roleId: string,
): Promise<void> {
  const { error } = await supabase
    .from("organization_members")
    .update({ role_id: roleId })
    .eq("organization_id", organizationId)
    .eq("user_id", userId);

  if (error) {
    throw error;
  }
}
