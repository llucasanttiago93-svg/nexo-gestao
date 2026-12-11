export type QuoteStatus = "open" | "approved" | "rejected" | "converted";

/** Situação mostrada na tela: "vencido" é calculado pela data de validade. */
export type QuoteDisplayStatus = QuoteStatus | "expired";

export interface Quote {
  id: string;
  number: number;
  customerId: string;
  customerName: string;
  status: QuoteStatus;
  validUntil: string | null;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  paymentMethod: string | null;
  notes: string | null;
  orderId: string | null;
  createdAt: string;
}

export interface QuoteItem {
  id: string;
  productId: string | null;
  productName: string;
  sku: string | null;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface QuoteDetails extends Quote {
  items: QuoteItem[];
  customerPhone: string | null;
  customerEmail: string | null;
}

export interface QuotesResult {
  quotes: Quote[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface GetQuotesParams {
  page?: number;
  pageSize?: number;
  status?: QuoteStatus | "all";
}

export interface CreateQuoteInput {
  customerId: string;
  items: { productId: string; quantity: number }[];
  discount: number;
  shipping: number;
  paymentMethod: string | null;
  notes: string;
  validUntil: string | null;
}
