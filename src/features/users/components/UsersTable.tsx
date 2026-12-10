import { UserRoleBadge } from "@/features/users/components/UserRoleBadge";
import { UserRoleControl } from "@/features/users/components/UserRoleControl";
import { getMemberDisplayName } from "@/features/users/users.constants";

import type { OrganizationUser, UserRole } from "@/features/users/users.types";

export interface UsersListProps {
  users: OrganizationUser[];
  roles: UserRole[];
  currentUserId: string | null;
  updatingUserId?: string | null;
  onRoleChange: (userId: string, roleId: string) => void;
}

const HEADERS = ["Usuário", "Perfil", "Alterar perfil", "Desde"];

/** Equipe em tabela (tablet e computador). */
export function UsersTable({ users, roles, currentUserId, updatingUserId, onRoleChange }: UsersListProps) {
  return (
    <div className="hidden overflow-hidden rounded-xl border border-gray-200 bg-white md:block">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left">
          <thead className="border-b border-gray-200 bg-gray-50">
            <tr>
              {HEADERS.map((header) => (
                <th key={header} className="px-6 py-4 text-sm font-semibold text-gray-700">{header}</th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {users.map((user) => {
              const isCurrentUser = user.userId === currentUserId;

              return (
                <tr key={user.userId}>
                  <td className="px-6 py-4 font-medium text-gray-900">
                    {getMemberDisplayName(user.fullName, isCurrentUser)}
                  </td>
                  <td className="px-6 py-4">
                    <UserRoleBadge role={user.role.slug} />
                  </td>
                  <td className="w-56 px-6 py-4">
                    <UserRoleControl
                      user={user}
                      roles={roles}
                      isCurrentUser={isCurrentUser}
                      isUpdating={updatingUserId === user.userId}
                      onRoleChange={onRoleChange}
                    />
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {new Date(user.createdAt).toLocaleDateString("pt-BR")}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
