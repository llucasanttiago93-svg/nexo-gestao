import { supabase } from "@/lib/supabase";

interface MemberRoleRow {
  role_id: string | null;
  role: string | null;
  roles: { slug: string } | null;
}

interface RolePermissionRow {
  permissions: { module: string; action: string } | null;
}

export interface MemberRole {
  roleId: string | null;
  roleSlug: string | null;
}

/** Papel do usuário na empresa atual. */
export async function findMemberRole(
  organizationId: string,
  userId: string,
): Promise<MemberRole | null> {
  const { data, error } = await supabase
    .from("organization_members")
    .select("role_id, role, roles(slug)")
    .eq("organization_id", organizationId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error("Não foi possível carregar o papel do usuário.");
  }

  if (!data) {
    return null;
  }

  const row = data as unknown as MemberRoleRow;

  return { roleId: row.role_id, roleSlug: row.roles?.slug ?? row.role };
}

/** Lista de permissões ligadas a um papel. */
export async function findRolePermissions(
  roleId: string,
): Promise<{ module: string; action: string }[]> {
  const { data, error } = await supabase
    .from("role_permissions")
    .select("permissions(module, action)")
    .eq("role_id", roleId);

  if (error) {
    throw new Error("Não foi possível carregar as permissões do usuário.");
  }

  return ((data ?? []) as unknown as RolePermissionRow[])
    .map((row) => row.permissions)
    .filter((permission): permission is { module: string; action: string } => Boolean(permission));
}
