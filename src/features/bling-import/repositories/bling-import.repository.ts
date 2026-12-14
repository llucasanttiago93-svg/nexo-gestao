import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";
import { SystemError } from "@/utils/errors";

import type { ImportFinanceSetup } from "@/features/bling-import/bling-import.types";

const MISSING_CODES = new Set(["42883", "PGRST202"]);

export type BlingImportFunction =
  | "bling_import_products"
  | "bling_import_customers"
  | "bling_import_suppliers"
  | "bling_import_orders"
  | "bling_import_receivables"
  | "bling_import_payables"
  | "bling_import_purchases";

function check(error: { code: string; message: string } | null, message: string) {
  if (error && MISSING_CODES.has(error.code)) {
    throw new SystemError("A importação do Bling ainda não está pronta nesta conta", "Função bling_import_* não existe (migração 044).");
  }
  throwIfError(error as Parameters<typeof throwIfError>[0], message);
}

/** Manda um lote para a função do banco; devolve quantos registros novos entraram. */
export async function callBlingImport(fn: BlingImportFunction, rows: unknown[]): Promise<number> {
  const { data, error } = await supabase.rpc(fn, { p_rows: rows });
  check(error, "Não foi possível importar esta parte dos dados do Bling");
  return Number(data ?? 0);
}

export async function callBlingFinanceSetup(setup: ImportFinanceSetup): Promise<number> {
  const { data, error } = await supabase.rpc("bling_import_finance_setup", {
    p_accounts: setup.accounts,
    p_categories: setup.categories,
  });
  check(error, "Não foi possível criar os caixas e bancos do Bling");
  return Number(data ?? 0);
}
