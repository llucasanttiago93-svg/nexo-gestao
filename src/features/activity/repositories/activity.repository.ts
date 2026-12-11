import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";

import type { ActivityAction, FieldChange } from "@/features/activity/activity.types";
import type { PageWindow } from "@/utils/pagination";

interface AuditLogRow {
  id: number;
  user_id: string | null;
  table_name: string;
  record_label: string | null;
  action: ActivityAction;
  changed_fields: Record<string, FieldChange> | null;
  created_at: string;
}

export interface ActivityRow {
  id: number;
  userId: string | null;
  tableName: string;
  recordLabel: string | null;
  action: ActivityAction;
  changedFields: Record<string, FieldChange> | null;
  createdAt: string;
}

/** Códigos de "tabela não existe" (migração 022 ainda não aplicada). */
const MISSING_TABLE_CODES = ["42P01", "PGRST205"];

function mapRow(row: AuditLogRow): ActivityRow {
  return {
    id: row.id,
    userId: row.user_id,
    tableName: row.table_name,
    recordLabel: row.record_label,
    action: row.action,
    changedFields: row.changed_fields,
    createdAt: row.created_at,
  };
}

/** Página do histórico da empresa. `undefined` se o banco ainda não tem o histórico. */
export async function findActivityPage(
  organizationId: string,
  window: PageWindow,
  tableName?: string,
): Promise<{ rows: ActivityRow[]; total: number } | undefined> {
  let query = supabase
    .from("audit_logs")
    .select("id, user_id, table_name, record_label, action, changed_fields, created_at", { count: "exact" })
    .eq("organization_id", organizationId)
    .order("created_at", { ascending: false })
    .range(window.from, window.to);

  if (tableName) query = query.eq("table_name", tableName);

  const { data, error, count } = await query;

  if (error && MISSING_TABLE_CODES.includes(error.code)) return undefined;
  throwIfError(error, "Não foi possível carregar o histórico");

  return { rows: ((data ?? []) as AuditLogRow[]).map(mapRow), total: count ?? 0 };
}
