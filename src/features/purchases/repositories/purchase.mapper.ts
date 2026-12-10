import type { Purchase, PurchaseItem } from "@/features/purchases/purchases.types";

export interface PurchaseRow {
  id: string;
  number: number;
  purchase_date: string;
  supplier_id: string;
  total: number | string;
  installments: number;
  payable_id: string | null;
  notes: string | null;
  created_at: string;
  suppliers: { name: string } | null;
  purchase_items?: { count: number }[];
}

export interface PurchaseItemRow {
  id: string;
  product_id: string;
  quantity: number;
  unit_cost: number | string;
  total: number | string;
  products: { name: string; sku: string } | null;
}

export function mapPurchase(row: PurchaseRow): Purchase {
  return {
    id: row.id,
    number: row.number,
    purchaseDate: row.purchase_date,
    supplierId: row.supplier_id,
    supplierName: row.suppliers?.name ?? "Fornecedor removido",
    total: Number(row.total),
    installments: row.installments,
    itemsCount: row.purchase_items?.[0]?.count ?? 0,
    payableId: row.payable_id,
    notes: row.notes,
    createdAt: row.created_at,
  };
}

export function mapPurchaseItem(row: PurchaseItemRow): PurchaseItem {
  return {
    id: row.id,
    productId: row.product_id,
    productName: row.products?.name ?? "Produto removido",
    sku: row.products?.sku ?? "",
    quantity: row.quantity,
    unitCost: Number(row.unit_cost),
    total: Number(row.total),
  };
}
