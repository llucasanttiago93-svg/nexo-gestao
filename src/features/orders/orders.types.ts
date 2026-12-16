import type { PeriodSelection } from "@/utils/period";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "completed"
  | "cancelled";

/** Filtro de situação da lista: uma situação, "open" (ainda não saiu: em aberto, confirmado, processando) ou todas. */
export type OrderStatusFilter = OrderStatus | "open" | "all";

export type PaymentStatus =
  | "pending"
  | "paid"
  | "partially_paid"
  | "refunded";

export interface Order {
  id: string;
  organizationId: string;
  orderNumber: number;
  customerId: string | null;
  customerName: string;
  /** Telefone do cliente (para mandar mensagem pelo WhatsApp). */
  customerPhone?: string | null;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: string | null;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  notes: string | null;
  /** Onde a venda aconteceu (loja, WhatsApp, Shopee...); null = não informado. */
  salesChannel: string | null;
  /** Número do pedido no Bling (vendas importadas); null nas feitas no Nexo. */
  blingNumber?: string | null;
  createdAt: string;
}

export interface OrdersResult {
  orders: Order[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface GetOrdersParams {
  search?: string;
  status?: OrderStatusFilter;
  paymentStatus?: PaymentStatus | "all";
  /** null ou ausente = todas as datas. */
  period?: PeriodSelection | null;
  page?: number;
  pageSize?: number;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string | null;
  productName: string;
  sku: string | null;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  createdAt: string;
}

export interface OrderDetails extends Order {
  items: OrderItem[];
}

export interface OrderCreateCustomer {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  /** CPF ou CNPJ. */
  document?: string | null;
  /** CEP do endereço (para calcular o frete). */
  zipCode?: string | null;
  /** Endereço numa linha ("Rua X, 10 - Centro - Cidade/UF"). */
  address?: string | null;
}

export interface OrderCreateProduct {
  id: string;
  name: string;
  sku: string;
  barcode: string | null;
  price: number;
  stock: number;
}

export interface OrderCreateItem {
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface OrderCreateData {
  customers: OrderCreateCustomer[];
  products: OrderCreateProduct[];
}
/** Pedido em aberto para salvar: sem orderId cria um novo; com orderId grava de novo o que existe. */
export interface SaveOpenOrderParams {
  orderId: string | null;
  /** Vazio = "Consumidor final". */
  customerId: string | null;
  items: { productId: string; quantity: number }[];
  discount: number;
  shipping: number;
  notes: string | null;
  /** Onde foi a venda (WhatsApp, loja...); null mantém o que estava. */
  salesChannel: string | null;
  /** Forma de pagamento combinada (Pix, cartão...); null mantém a que estava. */
  paymentMethod?: string | null;
}

export interface SavedOpenOrder {
  orderId: string;
  orderNumber: number;
  total: number;
}
