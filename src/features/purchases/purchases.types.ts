import type { PeriodSelection } from "@/utils/period";

/** Compra registrada (entrada de mercadoria). */
export interface Purchase {
  id: string;
  number: number;
  purchaseDate: string;
  supplierId: string;
  supplierName: string;
  total: number;
  installments: number;
  itemsCount: number;
  payableId: string | null;
  notes: string | null;
  createdAt: string;
}

export interface PurchaseItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitCost: number;
  total: number;
}

export interface PurchaseDetails extends Purchase {
  items: PurchaseItem[];
}

/** Produto que pode entrar numa compra. */
export interface PurchaseProduct {
  id: string;
  name: string;
  sku: string;
  barcode: string | null;
  costPrice: number;
  stock: number;
}

/** Linha da compra sendo montada na tela. */
export interface PurchaseDraftItem {
  productId: string;
  name: string;
  sku: string;
  quantity: number;
  unitCost: number;
}

export interface CreatePurchaseInput {
  supplierId: string;
  purchaseDate: string;
  installments: number;
  firstDueDate: string;
  notes: string;
  items: { productId: string; quantity: number; unitCost: number }[];
}

export interface CreatePurchaseResult {
  purchaseId: string;
  number: number;
  total: number;
}

export interface GetPurchasesParams {
  /** Só as compras deste fornecedor. */
  supplierId?: string;
  /** Data da compra; sem ela, todas as datas. */
  period?: PeriodSelection | null;
  /** Número da compra ou nome do fornecedor. */
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface PurchasesResult {
  purchases: Purchase[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
