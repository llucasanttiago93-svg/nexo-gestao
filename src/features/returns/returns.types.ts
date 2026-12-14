/** none = troca (não devolve dinheiro); os outros = como o dinheiro voltou ao cliente. */
export type RefundMethod = "none" | "credit" | "cash" | "pix" | "card" | "other";

export interface OrderReturnItem {
  orderItemId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderReturn {
  id: string;
  createdAt: string;
  reason: string | null;
  refundMethod: RefundMethod;
  /** Valor das mercadorias devolvidas, já com o desconto proporcional do pedido. */
  amount: number;
  items: OrderReturnItem[];
}

export interface RegisterReturnInput {
  orderId: string;
  items: { orderItemId: string; quantity: number }[];
  refundMethod: RefundMethod;
  reason: string | null;
}
