/** Área do sistema usada nas permissões (tabela permissions.module). */
export type PermissionModule =
  | "users"
  | "customers"
  | "products"
  | "orders"
  | "finance"
  | "inventory"
  | "purchases"
  | "reports"
  | "invoices"
  | "settings";

/** O que se faz na área (tabela permissions.action). */
export type PermissionAction =
  | "view"
  | "create"
  | "edit"
  | "delete"
  | "cancel"
  | "pay"
  | "invite"
  | "remove";

/** Uma permissão no formato "modulo.acao", ex.: "products.edit". */
export type PermissionKey = `${PermissionModule}.${PermissionAction}`;

/**
 * Permissões do usuário atual.
 * `controlled: false` significa que não deu para saber o papel: nada é escondido,
 * porque quem protege os dados de verdade é o banco (RLS).
 */
export interface PermissionSet {
  controlled: boolean;
  roleSlug: string | null;
  keys: ReadonlySet<string>;
}
