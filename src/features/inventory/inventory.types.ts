import type { PeriodKey } from "@/utils/date-range";

export type StockMovementType =
  | "initial"
  | "sale"
  | "sale_cancel"
  | "purchase"
  | "adjustment"
  | "return"
  | "manual_in"
  | "loss"
  | "internal_use"
  | "kit";

/** Movimento lançado à mão na tela Estoque: entrada avulsa ou saída que não é venda. */
export type ManualMovementKind = "manual_in" | "loss" | "internal_use";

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

/** Movimento com o nome do produto, para o histórico de todos os produtos. */
export interface StockMovementWithProduct extends StockMovement {
  productName: string;
  productSku: string | null;
  /** Produto cuja tela abre ao clicar (a variação abre o produto principal). */
  productPageId: string;
}

export interface StockHistoryFilters {
  /** Vazio = todos os tipos. */
  type: StockMovementType | "";
  period: PeriodKey;
  /** Nome, código ou código de barras do produto. */
  search: string;
}

export interface StockHistoryResult {
  movements: StockMovementWithProduct[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/** Resumo do estoque (produtos ativos). */
export interface StockSummary {
  productsCount: number;
  units: number;
  costValue: number;
  saleValue: number;
  outCount: number;
  lowCount: number;
}

export interface ManualMovementInput {
  productId: string;
  currentStock: number;
  kind: ManualMovementKind;
  quantity: number;
  notes: string;
}
