import { UserRoleBadge } from "@/features/users/components/UserRoleBadge";
import { UserRoleControl } from "@/features/users/components/UserRoleControl";
import { getMemberDisplayName } from "@/features/users/users.constants";

import type { UsersListProps } from "@/features/users/components/UsersTable";

/** Equipe em cartões (celular). */
export function UsersMobileList({ users, roles, currentUserId, updatingUserId, onRoleChange }: UsersListProps) {
  return (
    <ul className="space-y-3 md:hidden">
      {users.map((user) => {
        const isCurrentUser = user.userId === currentUserId;

        return (
          <li key={user.userId} className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-medium text-gray-900">
                  {getMemberDisplayName(user.fullName, isCurrentUser)}
                </p>
                <p className="mt-0.5 text-xs text-gray-500">
                  Desde {new Date(user.createdAt).toLocaleDateString("pt-BR")}
                </p>
              </div>
              <UserRoleBadge role={user.role.slug} />
            </div>

            <div className="mt-3">
              <UserRoleControl
                user={user}
                roles={roles}
                isCurrentUser={isCurrentUser}
                isUpdating={updatingUserId === user.userId}
                onRoleChange={onRoleChange}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
