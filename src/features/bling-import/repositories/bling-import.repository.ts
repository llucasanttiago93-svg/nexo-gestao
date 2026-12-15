import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";
import { SystemError } from "@/utils/errors";

import type { ImportFinanceSetup, ImportInvoiceNumbering } from "@/features/bling-import/bling-import.types";

const MISSING_CODES = new Set(["42883", "PGRST202"]);

export type BlingImportFunction =
  | "bling_import_products"
  | "bling_import_product_details"
  | "bling_import_customer_details"
  | "bling_import_customers"
  | "bling_import_suppliers"
  | "bling_import_orders"
  | "bling_import_receivables"
  | "bling_import_payables"
  | "bling_import_purchases"
  | "bling_import_fiscal_documents"
  | "bling_import_supplier_invoices";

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

/** A próxima NF-e do Nexo continua a numeração do Bling (nunca volta para trás). Devolve 1 se mudou. */
export async function callBlingInvoiceNumbering(numbering: ImportInvoiceNumbering): Promise<number> {
  const { data, error } = await supabase.rpc("bling_import_invoice_numbering", {
    p_series: numbering.series,
    p_last_number: numbering.lastNumber,
  });
  check(error, "Não foi possível acertar a numeração da nota fiscal");
  return Number(data ?? 0);
}
