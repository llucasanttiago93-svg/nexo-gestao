import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";
import { SystemError } from "@/utils/errors";

import type {
  ManualMovementKind,
  StockMovementType,
  StockMovementWithProduct,
  StockSummary,
} from "@/features/inventory/inventory.types";
import type { PageWindow } from "@/utils/pagination";

interface MovementWithProductRow {
  id: string;
  product_id: string;
  type: StockMovementType;
  quantity: number;
  stock_after: number | null;
  reference_id: string | null;
  notes: string | null;
  user_id: string | null;
  created_at: string;
  products: { name: string; sku: string | null; parent_id: string | null } | null;
}

interface StockSummaryRow {
  products_count: number;
  units: number;
  cost_value: number | string;
  sale_value: number | string;
  out_count: number;
  low_count: number;
}

export interface MovementHistoryFilters {
  type?: StockMovementType;
  productIds?: string[];
  from?: string;
  to?: string;
}

const NOT_ACTIVATED = "A tela de estoque ainda não está pronta nesta conta";
const MISSING_DETAIL = "Função ou tipo de movimento não existe (migração 043).";
const MISSING_CODES = new Set(["42P01", "PGRST205", "PGRST202", "42883"]);

function mapMovement(row: MovementWithProductRow): StockMovementWithProduct {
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
    productName: row.products?.name ?? "Produto excluído",
    productSku: row.products?.sku ?? null,
    productPageId: row.products?.parent_id ?? row.product_id,
  };
}

export async function findOrganizationMovementsPage(
  organizationId: string,
  window: PageWindow,
  filters: MovementHistoryFilters,
): Promise<{ movements: StockMovementWithProduct[]; total: number }> {
  let query = supabase
    .from("stock_movements")
    .select("*, products(name, sku, parent_id)", { count: "exact" })
    .eq("organization_id", organizationId);

  if (filters.type) query = query.eq("type", filters.type);
  if (filters.productIds) query = query.in("product_id", filters.productIds);
  if (filters.from) query = query.gte("created_at", filters.from);
  if (filters.to) query = query.lt("created_at", filters.to);

  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .range(window.from, window.to);

  throwIfError(error, "Não foi possível carregar o histórico de estoque");

  return {
    movements: ((data ?? []) as MovementWithProductRow[]).map(mapMovement),
    total: count ?? 0,
  };
}

/** Resumo do estoque; `null` quando a migração 043 ainda não rodou. */
export async function findStockSummary(): Promise<StockSummary | null> {
  const { data, error } = await supabase.rpc("stock_summary");

  if (error && MISSING_CODES.has(error.code)) return null;
  throwIfError(error, "Não foi possível calcular o resumo do estoque");

  const row = ((data ?? []) as StockSummaryRow[])[0];
  if (!row) return null;

  return {
    productsCount: row.products_count,
    units: Number(row.units),
    costValue: Number(row.cost_value),
    saleValue: Number(row.sale_value),
    outCount: row.out_count,
    lowCount: row.low_count,
  };
}

/** Entrada avulsa, perda ou uso interno (migração 043). Devolve o estoque novo. */
export async function callRegisterStockMovement(input: {
  productId: string;
  kind: ManualMovementKind;
  quantity: number;
  notes: string;
}): Promise<number> {
  const { data, error } = await supabase.rpc("register_stock_movement", {
    p_product_id: input.productId,
    p_kind: input.kind,
    p_quantity: input.quantity,
    p_notes: input.notes.trim() || null,
  });

  if (error && MISSING_CODES.has(error.code)) throw new SystemError(NOT_ACTIVATED, MISSING_DETAIL);
  throwIfError(error, "Não foi possível lançar o movimento de estoque");

  return Number(data);
}
