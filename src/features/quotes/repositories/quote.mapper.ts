import type { Quote, QuoteItem, QuoteStatus } from "@/features/quotes/quotes.types";

type Numeric = number | string;

export interface QuoteRow {
  id: string;
  number: number;
  customer_id: string;
  status: QuoteStatus;
  valid_until: string | null;
  subtotal: Numeric;
  discount: Numeric;
  shipping: Numeric;
  total: Numeric;
  payment_method: string | null;
  notes: string | null;
  order_id: string | null;
  created_at: string;
  customers: { name: string; phone?: string | null; email?: string | null } | null;
}

export interface QuoteItemRow {
  id: string;
  product_id: string | null;
  product_name: string;
  sku: string | null;
  quantity: number;
  unit_price: Numeric;
  total_price: Numeric;
}

export const QUOTE_LIST_SELECT =
  "id, number, customer_id, status, valid_until, subtotal, discount, shipping, total, payment_method, notes, order_id, created_at, customers(name)";

export const QUOTE_DETAILS_SELECT =
  "id, number, customer_id, status, valid_until, subtotal, discount, shipping, total, payment_method, notes, order_id, created_at, customers(name, phone, email), quote_items(id, product_id, product_name, sku, quantity, unit_price, total_price)";

export function mapQuote(row: QuoteRow): Quote {
  return {
    id: row.id,
    number: row.number,
    customerId: row.customer_id,
    customerName: row.customers?.name ?? "Cliente removido",
    status: row.status,
    validUntil: row.valid_until,
    subtotal: Number(row.subtotal),
    discount: Number(row.discount),
    shipping: Number(row.shipping),
    total: Number(row.total),
    paymentMethod: row.payment_method,
    notes: row.notes,
    orderId: row.order_id,
    createdAt: row.created_at,
  };
}

export function mapQuoteItem(row: QuoteItemRow): QuoteItem {
  return {
    id: row.id,
    productId: row.product_id,
    productName: row.product_name,
    sku: row.sku,
    quantity: row.quantity,
    unitPrice: Number(row.unit_price),
    totalPrice: Number(row.total_price),
  };
}
