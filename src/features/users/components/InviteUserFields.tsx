import type { InviteRoleOption } from "@/features/users/hooks/useInviteUserForm";

const INPUT_CLASS =
  "w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const LABEL_CLASS = "mb-1 block text-sm font-medium text-gray-700";

interface InviteUserFieldsProps {
  fields: { name: string; email: string; roleId: string };
  roles: InviteRoleOption[];
  disabled: boolean;
  onNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onRoleChange: (value: string) => void;
}

export function InviteUserFields({
  fields,
  roles,
  disabled,
  onNameChange,
  onEmailChange,
  onRoleChange,
}: InviteUserFieldsProps) {
  return (
    <>
      <div>
        <label htmlFor="invite-name" className={LABEL_CLASS}>Nome</label>
        <input
          id="invite-name"
          value={fields.name}
          onChange={(event) => onNameChange(event.target.value)}
          maxLength={100}
          required
          disabled={disabled}
          autoComplete="name"
          className={INPUT_CLASS}
          placeholder="Nome do usuário"
        />
      </div>

      <div>
        <label htmlFor="invite-email" className={LABEL_CLASS}>E-mail</label>
        <input
          id="invite-email"
          type="email"
          value={fields.email}
          onChange={(event) => onEmailChange(event.target.value)}
          maxLength={254}
          required
          disabled={disabled}
          autoComplete="email"
          className={INPUT_CLASS}
          placeholder="usuario@empresa.com"
        />
      </div>

      <div>
        <label htmlFor="invite-role" className={LABEL_CLASS}>Perfil de acesso</label>
        <select
          id="invite-role"
          value={fields.roleId}
          onChange={(event) => onRoleChange(event.target.value)}
          required
          disabled={disabled}
          className={`${INPUT_CLASS} bg-white`}
        >
          <option value="" disabled>
            Selecione um perfil
          </option>

          {roles
            .filter((role) => role.slug !== "owner")
            .map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
        </select>
      </div>
    </>
  );
}
