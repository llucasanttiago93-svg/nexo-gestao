import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";
import { SystemError } from "@/utils/errors";

import {
  mapPurchase,
  mapPurchaseItem,
  type PurchaseItemRow,
  type PurchaseRow,
} from "@/features/purchases/repositories/purchase.mapper";

import type {
  CreatePurchaseInput,
  CreatePurchaseResult,
  Purchase,
  PurchaseDetails,
} from "@/features/purchases/purchases.types";
import type { PageWindow } from "@/utils/pagination";

const NOT_ACTIVATED = "As compras ainda não estão prontas nesta conta";
const MISSING_CODES = new Set(["42P01", "PGRST205", "PGRST202"]);

function assertActivated(code: string | undefined) {
  if (code && MISSING_CODES.has(code)) throw new SystemError(NOT_ACTIVATED, `[${code}] Tabelas ou função de compras não existem (migração 025).`);
}

export interface PurchasesPageFilter {
  supplierId?: string;
  /** AAAA-MM-DD (inclusivo). */
  dateFrom?: string;
  dateTo?: string;
  number?: number;
  supplierName?: string;
}

export async function findPurchasesPage(
  organizationId: string,
  window: PageWindow,
  filter: PurchasesPageFilter = {},
): Promise<{ purchases: Purchase[]; total: number }> {
  // Buscando pelo fornecedor, o join vira obrigatório para filtrar pelo nome dele.
  const suppliers = filter.supplierName ? "suppliers!inner(name)" : "suppliers(name)";
  let query = supabase
    .from("purchases")
    .select(`*, ${suppliers}, purchase_items(count)`, { count: "exact" })
    .eq("organization_id", organizationId);
  if (filter.supplierId) query = query.eq("supplier_id", filter.supplierId);
  if (filter.dateFrom) query = query.gte("purchase_date", filter.dateFrom);
  if (filter.dateTo) query = query.lte("purchase_date", filter.dateTo);
  if (filter.number) query = query.eq("number", filter.number);
  if (filter.supplierName) query = query.ilike("suppliers.name", `%${filter.supplierName.replace(/[%_,()]/g, " ")}%`);
  const { data, error, count } = await query
    .order("purchase_date", { ascending: false })
    .order("number", { ascending: false })
    .range(window.from, window.to);

  assertActivated(error?.code);
  throwIfError(error, "Não foi possível carregar as compras");

  return {
    purchases: ((data ?? []) as PurchaseRow[]).map(mapPurchase),
    total: count ?? 0,
  };
}

export async function findPurchaseById(
  organizationId: string,
  purchaseId: string,
): Promise<PurchaseDetails> {
  const { data, error } = await supabase
    .from("purchases")
    .select("*, suppliers(name), purchase_items(id, product_id, quantity, unit_cost, total, products(name, sku))")
    .eq("id", purchaseId)
    .eq("organization_id", organizationId)
    .single();

  assertActivated(error?.code);
  throwIfError(error, "Não foi possível carregar a compra");

  const row = data as PurchaseRow & { purchase_items: PurchaseItemRow[] };
  const items = (row.purchase_items ?? []).map(mapPurchaseItem);

  return { ...mapPurchase({ ...row, purchase_items: [{ count: items.length }] }), items };
}

/** Conta as compras do fornecedor (0 se as compras ainda não existem no banco). */
export async function countSupplierPurchases(
  organizationId: string,
  supplierId: string,
): Promise<number> {
  const { count, error } = await supabase
    .from("purchases")
    .select("id", { count: "exact", head: true })
    .eq("organization_id", organizationId)
    .eq("supplier_id", supplierId);

  if (error && MISSING_CODES.has(error.code)) return 0;

  throwIfError(error, "Não foi possível verificar as compras do fornecedor");

  return count ?? 0;
}

interface CreatePurchaseRow {
  purchase_id: string;
  number: number;
  total: number | string;
}

/** Função do banco que registra a compra inteira numa transação (migração 025). */
export async function callCreatePurchase(input: CreatePurchaseInput): Promise<CreatePurchaseResult> {
  const { data, error } = await supabase.rpc("create_purchase", {
    p_supplier_id: input.supplierId,
    p_items: input.items.map((item) => ({
      product_id: item.productId,
      quantity: item.quantity,
      unit_cost: item.unitCost,
    })),
    p_purchase_date: input.purchaseDate,
    p_installments: input.installments,
    p_first_due_date: input.firstDueDate || null,
    p_notes: input.notes.trim() || null,
  });

  assertActivated(error?.code);
  throwIfError(error, "Não foi possível registrar a compra");

  const row = data as CreatePurchaseRow;

  return { purchaseId: row.purchase_id, number: row.number, total: Number(row.total) };
}
