import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";

import type { ErrorReport } from "@/lib/error-reporting";
import type { PageWindow } from "@/utils/pagination";

interface AppErrorRow {
  id: number;
  user_id: string | null;
  screen: string | null;
  action: string | null;
  message: string;
  technical_detail: string | null;
  created_at: string;
}

export interface SystemErrorRow {
  id: number;
  userId: string | null;
  screen: string | null;
  action: string | null;
  message: string;
  technicalDetail: string | null;
  createdAt: string;
}

/** Códigos de "tabela não existe" (migração 028 ainda não aplicada). */
const MISSING_TABLE_CODES = ["42P01", "PGRST205"];

function mapRow(row: AppErrorRow): SystemErrorRow {
  return {
    id: row.id,
    userId: row.user_id,
    screen: row.screen,
    action: row.action,
    message: row.message,
    technicalDetail: row.technical_detail,
    createdAt: row.created_at,
  };
}

/**
 * Grava um erro pela função do banco. Falhas aqui são ignoradas de propósito:
 * registrar um erro nunca pode gerar outro aviso na tela.
 */
export async function insertSystemError(report: ErrorReport): Promise<void> {
  await supabase.rpc("log_app_error", {
    p_screen: report.screen,
    p_action: report.action,
    p_message: report.message,
    p_technical_detail: report.technicalDetail,
    p_user_agent: report.userAgent,
  });
}

/** Página dos erros da empresa. `undefined` se o banco ainda não tem o registro de erros. */
export async function findSystemErrorsPage(
  organizationId: string,
  window: PageWindow,
): Promise<{ rows: SystemErrorRow[]; total: number } | undefined> {
  const { data, error, count } = await supabase
    .from("app_errors")
    .select("id, user_id, screen, action, message, technical_detail, created_at", { count: "exact" })
    .eq("organization_id", organizationId)
    .order("created_at", { ascending: false })
    .range(window.from, window.to);

  if (error && MISSING_TABLE_CODES.includes(error.code)) return undefined;
  throwIfError(error, "Não foi possível carregar os erros do sistema");

  return { rows: ((data ?? []) as AppErrorRow[]).map(mapRow), total: count ?? 0 };
}
