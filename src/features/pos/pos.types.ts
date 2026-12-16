import type { OrderLineInput, OrderShippingDetails } from "@/features/orders/orders.types";
import type { SaleInstallment } from "@/features/pos/pos.installments.rules";
import type { FinishStatus } from "@/features/pos/pos.status.rules";

/** on_account = fiado: o cliente paga depois (fica em aberto na conta a receber dele). */
export type PosPaymentMethod = "cash" | "pix" | "debit_card" | "credit_card" | "other" | "on_account" | "customer_credit";

/** Abas da venda no caixa, na ordem do atendimento. */
export type PosTab = "product" | "customer" | "payment";

/** Produto disponível para venda no caixa. */
export interface PosProduct {
  id: string;
  name: string;
  sku: string;
  /** Código de barras (só números), lido pelo leitor do caixa. */
  barcode: string | null;
  price: number;
  stock: number;
}

/** Uma forma de pagamento da venda, com o valor que fica na venda (sem o troco). */
export interface PosPayment {
  method: PosPaymentMethod;
  amount: number;
}

export interface PosSaleInput {
  sessionId: string;
  /** Com o preço e o desconto escolhidos na hora. */
  items: OrderLineInput[];
  /** Parcelas: forma, valor e data (sem o troco). */
  payments: SaleInstallment[];
  /** Vazio = "Consumidor final". */
  customerId: string | null;
  discount: number;
  /** Frete da venda com entrega (0 = levou na hora). */
  shipping: number;
  /** Como vai ser entregue (sem frete, valor, Correios, motoboy). */
  shippingDetails: OrderShippingDetails;
  notes: string | null;
  /** Pedido em aberto reaberto no PDV; null = venda nova. */
  orderId: string | null;
  /** Onde foi a venda; null = loja física (ou o canal do pedido reaberto). */
  salesChannel: string | null;
  /** Situação do pedido escolhida ao finalizar. */
  status: FinishStatus;
}

export interface PosSaleResult {
  orderId: string;
  orderNumber: number;
  total: number;
}

/** Caixa aberto (uma "sessão" de trabalho no PDV). */
export interface PosSession {
  id: string;
  openedAt: string;
  openingAmount: number;
  status: "open" | "closed";
  closedAt: string | null;
  expectedCash: number | null;
  countedCash: number | null;
}

export type PosMovementType = "withdrawal" | "supply";

/** Sangria (retirada) ou suprimento (reforço de troco). */
export interface PosSessionMovement {
  id: string;
  type: PosMovementType;
  amount: number;
  reason: string | null;
  createdAt: string;
}

/** Venda feita no caixa, para o resumo e o fechamento. */
export interface PosSessionSale {
  orderId: string;
  orderNumber: number;
  total: number;
  status: string;
  createdAt: string;
  payments: PosPayment[];
}

export interface PosSessionSummary {
  salesCount: number;
  salesTotal: number;
  byMethod: Record<PosPaymentMethod, number>;
  supplies: number;
  withdrawals: number;
  /** Dinheiro que deveria estar na gaveta. */
  expectedCash: number;
}
