import type { PaginatedResult } from "@/utils/pagination";

export type ActivityAction = "insert" | "update" | "delete";

export interface FieldChange {
  from: unknown;
  to: unknown;
}

/** Uma linha do histórico de alterações (tabela audit_logs, migração 022). */
export interface ActivityEntry {
  id: number;
  userId: string | null;
  userName: string | null;
  tableName: string;
  recordLabel: string | null;
  action: ActivityAction;
  changedFields: Record<string, FieldChange> | null;
  createdAt: string;
}

export interface GetActivityParams {
  page?: number;
  pageSize?: number;
  /** Filtra por área (nome da tabela); vazio = todas. */
  tableName?: string;
}

export interface ActivityResult extends PaginatedResult {
  entries: ActivityEntry[];
  /** `false` quando o banco ainda não tem o histórico (migração 022). */
  available: boolean;
}
