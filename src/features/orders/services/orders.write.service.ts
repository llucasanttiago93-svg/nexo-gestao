import { getTenantScope } from "@/features/organization/services/organization.service";
import {
  createOrderWithItems,
  updateOrderFields,
} from "@/features/orders/repositories/orders.repository";

import type {
  OrderCreateItem,
  OrderStatus,
  PaymentStatus,
} from "@/features/orders/orders.types";

export interface CreateOrderInput {
  customerId: string;
  items: OrderCreateItem[];
  discount: number;
  shipping: number;
  paymentMethod: string | null;
  notes: string;
  salesChannel: string | null;
}

/** Cria o pedido e devolve o id gerado. Preços e totais são calculados no banco. */
export async function createOrder({ salesChannel, ...input }: CreateOrderInput): Promise<string> {
  const orderId = await createOrderWithItems({
    ...input,
    items: input.items.map(({ productId, quantity }) => ({
      productId,
      quantity,
    })),
  });

  if (!orderId) {
    throw new Error("O pedido foi processado, mas o ID não foi retornado.");
  }

  if (salesChannel) await updateOrderSalesChannel(orderId, salesChannel);

  return orderId;
}

export async function updateOrderSalesChannel(orderId: string, salesChannel: string | null): Promise<void> {
  await updateOrderFields(
    await getTenantScope(),
    orderId,
    { sales_channel: salesChannel },
    "Não foi possível salvar onde a venda aconteceu",
  );
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
): Promise<void> {
  await updateOrderFields(
    await getTenantScope(),
    orderId,
    { status },
    "Não foi possível atualizar o status do pedido",
  );
}

export async function updateOrderPaymentStatus(
  orderId: string,
  paymentStatus: PaymentStatus,
): Promise<void> {
  await updateOrderFields(
    await getTenantScope(),
    orderId,
    { payment_status: paymentStatus },
    "Não foi possível atualizar o pagamento do pedido",
  );
}
