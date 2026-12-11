import { supabase } from "@/lib/supabase";
import { fetchAllPages } from "@/lib/fetch-all-pages";

import type { ReorderProduct, SaleMovement } from "@/features/purchases/purchases.reorder.rules";

interface ReorderProductRow {
  id: string;
  name: string;
  sku: string | null;
  stock: number | null;
  min_stock: number | null;
  cost_price: number | string | null;
}

interface SaleMovementRow {
  product_id: string;
  quantity: number;
}

/** Produtos ativos com estoque próprio (sem o produto "pai" das variações). */
export async function findReorderProducts(organizationId: string): Promise<ReorderProduct[]> {
  const rows = await fetchAllPages<ReorderProductRow>(
    (from, to) =>
      supabase
        .from("products")
        .select("id, name, sku, stock, min_stock, cost_price")
        .eq("organization_id", organizationId)
        .eq("status", "active")
        .eq("has_variations", false)
        .order("name")
        .range(from, to),
    "Não foi possível carregar os produtos.",
  );

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    sku: row.sku ?? "",
    stock: Number(row.stock ?? 0),
    minStock: Number(row.min_stock ?? 0),
    costPrice: Number(row.cost_price ?? 0),
  }));
}

/** Vendas e cancelamentos de venda desde a data informada. */
export async function findSaleMovementsSince(organizationId: string, since: string): Promise<SaleMovement[]> {
  const rows = await fetchAllPages<SaleMovementRow>(
    (from, to) =>
      supabase
        .from("stock_movements")
        .select("product_id, quantity")
        .eq("organization_id", organizationId)
        .in("type", ["sale", "sale_cancel"])
        .gte("created_at", since)
        .order("created_at")
        .range(from, to),
    "Não foi possível carregar as vendas.",
  );

  return rows.map((row) => ({ productId: row.product_id, quantity: row.quantity }));
}
