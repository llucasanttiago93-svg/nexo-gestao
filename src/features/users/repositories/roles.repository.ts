import { supabase } from "@/lib/supabase";

import {
  mapRole,
  type RoleRow,
} from "@/features/users/repositories/users.mapper";

import type { UserRole } from "@/features/users/users.types";

/** Perfis que podem ser atribuídos a outros usuários (todos menos o proprietário). */
export async function findAssignableRoles(): Promise<UserRole[]> {
  const { data, error } = await supabase
    .from("roles")
    .select(`
      id,
      name,
      slug,
      description,
      is_system
    `)
    .neq("slug", "owner")
    .order("name", { ascending: true });

  if (error) {
    throw error;
  }

  return ((data ?? []) as RoleRow[]).map(mapRole);
}
