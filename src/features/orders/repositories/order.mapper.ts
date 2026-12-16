import type {
  Order,
  OrderItem,
  OrderShippingDetails,
  OrderStatus,
  PaymentStatus,
  ShippingMode,
} from "@/features/orders/orders.types";

/** Colunas lidas de `orders`, incluindo o nome do cliente. */
export const ORDER_SELECT = `
  id,
  organization_id,
  order_number,
  customer_id,
  status,
  payment_status,
  payment_method,
  subtotal,
  discount,
  shipping,
  total,
  notes,
  sales_channel,
  import_ref,
  shipping_mode,
  shipping_service_code,
  shipping_service_name,
  package_weight_kg,
  package_width_cm,
  package_height_cm,
  package_length_cm,
  created_at,
  customers (
    name,
    phone
  )
`;

export const ORDER_ITEM_SELECT = `
  id,
  order_id,
  product_id,
  product_name,
  sku,
  quantity,
  unit_price,
  discount,
  total_price,
  created_at
`;

type Numeric = number | string;

export interface OrderRow {
  id: string;
  organization_id: string;
  order_number: number;
  customer_id: string | null;
  status: OrderStatus;
  payment_status: PaymentStatus;
  payment_method: string | null;
  subtotal: Numeric;
  discount: Numeric;
  shipping: Numeric;
  total: Numeric;
  notes: string | null;
  import_ref?: string | null;
  sales_channel?: string | null;
  shipping_mode?: ShippingMode | null;
  shipping_service_code?: string | null;
  shipping_service_name?: string | null;
  package_weight_kg?: Numeric | null;
  package_width_cm?: Numeric | null;
  package_height_cm?: Numeric | null;
  package_length_cm?: Numeric | null;
  created_at: string;
  customers: { name: string; phone?: string | null } | { name: string; phone?: string | null }[] | null;
}

export interface OrderItemRow {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  sku: string | null;
  quantity: number;
  unit_price: Numeric;
  discount?: Numeric | null;
  total_price: Numeric;
  created_at: string;
}

const toNumber = (value: Numeric | null | undefined) => (value === null || value === undefined ? null : Number(value));

/** Frete guardado no pedido (057); null nos pedidos antigos. */
function mapShippingDetails(row: OrderRow): OrderShippingDetails | null {
  if (!row.shipping_mode) return null;
  return {
    mode: row.shipping_mode,
    serviceCode: row.shipping_service_code ?? null,
    serviceName: row.shipping_service_name ?? null,
    weightKg: toNumber(row.package_weight_kg),
    widthCm: toNumber(row.package_width_cm),
    heightCm: toNumber(row.package_height_cm),
    lengthCm: toNumber(row.package_length_cm),
  };
}

export function mapOrder(row: OrderRow): Order {
  const customer = Array.isArray(row.customers)
    ? row.customers[0]
    : row.customers;

  return {
    id: row.id,
    organizationId: row.organization_id,
    orderNumber: row.order_number,
    customerId: row.customer_id,
    customerName: customer?.name ?? "Cliente não informado",
    customerPhone: customer?.phone ?? null,
    status: row.status,
    paymentStatus: row.payment_status,
    paymentMethod: row.payment_method,
    subtotal: Number(row.subtotal),
    discount: Number(row.discount),
    shipping: Number(row.shipping),
    total: Number(row.total),
    notes: row.notes,
    salesChannel: row.sales_channel ?? null,
    shippingDetails: mapShippingDetails(row),
    blingNumber: row.import_ref?.startsWith("pedido:") ? row.import_ref.slice("pedido:".length) : null,
    createdAt: row.created_at,
  };
}

export function mapOrderItem(item: OrderItemRow): OrderItem {
  return {
    id: item.id,
    orderId: item.order_id,
    productId: item.product_id,
    productName: item.product_name,
    sku: item.sku,
    quantity: item.quantity,
    unitPrice: Number(item.unit_price),
    discount: Number(item.discount ?? 0),
    totalPrice: Number(item.total_price),
    createdAt: item.created_at,
  };
}
