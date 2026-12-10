export type PosPaymentMethod = "cash" | "pix" | "debit_card" | "credit_card";

/** Produto disponível para venda no caixa. */
export interface PosProduct {
  id: string;
  name: string;
  sku: string;
  price: number;
  stock: number;
}

export interface PosSaleInput {
  items: { productId: string; quantity: number }[];
  paymentMethod: PosPaymentMethod;
  /** Vazio = "Consumidor final". */
  customerId: string | null;
  discount: number;
}

export interface PosSaleResult {
  orderId: string;
  orderNumber: number;
  total: number;
}
