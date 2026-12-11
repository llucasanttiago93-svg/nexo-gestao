import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";
import { SystemError } from "@/utils/errors";

import type { StockMovement, StockMovementType } from "@/features/inventory/inventory.types";
import type { PageWindow } from "@/utils/pagination";

interface StockMovementRow {
  id: string;
  product_id: string;
  type: StockMovementType;
  quantity: number;
  stock_after: number | null;
  reference_id: string | null;
  notes: string | null;
  user_id: string | null;
  created_at: string;
}

const NOT_ACTIVATED = "O histórico de estoque ainda não está pronto nesta conta";
const MISSING_DETAIL = "Tabela ou função do histórico de estoque não existe (migração 027).";
const MISSING_CODES = new Set(["42P01", "PGRST205", "PGRST202"]);

function mapMovement(row: StockMovementRow): StockMovement {
  return {
    id: row.id,
    productId: row.product_id,
    type: row.type,
    quantity: row.quantity,
    stockAfter: row.stock_after,
    referenceId: row.reference_id,
    notes: row.notes,
    userId: row.user_id,
    userName: null,
    createdAt: row.created_at,
  };
}

export async function findStockMovementsPage(
  organizationId: string,
  productId: string,
  window: PageWindow,
): Promise<{ movements: StockMovement[]; total: number }> {
  const { data, error, count } = await supabase
    .from("stock_movements")
    .select("*", { count: "exact" })
    .eq("organization_id", organizationId)
    .eq("product_id", productId)
    .order("created_at", { ascending: false })
    .range(window.from, window.to);

  if (error && MISSING_CODES.has(error.code)) throw new SystemError(NOT_ACTIVATED, MISSING_DETAIL);
  throwIfError(error, "Não foi possível carregar o histórico de estoque");

  return {
    movements: ((data ?? []) as StockMovementRow[]).map(mapMovement),
    total: count ?? 0,
  };
}

/** Função do banco que muda o estoque e registra o ajuste (migração 027). */
export async function callAdjustProductStock(productId: string, newStock: number, notes: string): Promise<void> {
  const { error } = await supabase.rpc("adjust_product_stock", {
    p_product_id: productId,
    p_new_stock: newStock,
    p_notes: notes.trim() || null,
  });

  if (error && MISSING_CODES.has(error.code)) throw new SystemError(NOT_ACTIVATED, MISSING_DETAIL);
  throwIfError(error, "Não foi possível ajustar o estoque");
}
