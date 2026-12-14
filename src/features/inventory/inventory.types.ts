export type StockMovementType = "initial" | "sale" | "sale_cancel" | "purchase" | "adjustment" | "return";

/** Uma entrada ou saída de estoque de um produto. */
export interface StockMovement {
  id: string;
  productId: string;
  type: StockMovementType;
  /** Positivo = entrada; negativo = saída. */
  quantity: number;
  stockAfter: number | null;
  referenceId: string | null;
  notes: string | null;
  userId: string | null;
  userName: string | null;
  createdAt: string;
}

export interface StockMovementsResult {
  movements: StockMovement[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface StockAdjustmentInput {
  productId: string;
  currentStock: number;
  newStock: number;
  notes: string;
}
