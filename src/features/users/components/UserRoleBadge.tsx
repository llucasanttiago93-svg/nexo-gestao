import { Badge } from "@/components/ui/Badge";

import { ROLE_LABELS } from "@/features/users/users.constants";

import type { UserRoleSlug } from "@/features/users/users.types";

interface UserRoleBadgeProps {
  role: UserRoleSlug;
}

export function UserRoleBadge({ role }: UserRoleBadgeProps) {
  return <Badge>{ROLE_LABELS[role]}</Badge>;
}