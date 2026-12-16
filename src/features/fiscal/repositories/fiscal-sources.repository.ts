// Lê o pedido, os itens (com os dados fiscais do produto) e o cliente para montar a nota.

import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";

import type { FiscalItemInput, FiscalRecipient } from "@/features/fiscal/fiscal.draft.types";
import type { IeStatus } from "@/features/fiscal/fiscal.types";

type Numeric = number | string;
type One<T> = T | T[] | null;

interface ProductFiscalRow {
  barcode: string | null;
  ncm: string | null;
  cest: string | null;
  unit: string | null;
  origin: number | null;
  icms_st: boolean | null;
}

interface OrderItemRow {
  product_id: string | null;
  product_name: string;
  sku: string | null;
  quantity: Numeric;
  unit_price: Numeric;
  discount: Numeric | null;
  products: One<ProductFiscalRow>;
}

interface CustomerRow {
  name: string;
  document: string | null;
  email: string | null;
  ie_status: IeStatus | null;
  state_registration: string | null;
  zip_code: string | null;
  address: string | null;
  number: string | null;
  complement: string | null;
  neighborhood: string | null;
  city: string | null;
  state: string | null;
  city_code: string | null;
}

interface OrderRow {
  id: string;
  order_number: number;
  payment_method: string | null;
  discount: Numeric;
  shipping: Numeric;
  customers: One<CustomerRow>;
  order_payments: { method: string; amount: Numeric }[] | null;
  order_items: OrderItemRow[];
}

export interface OrderForInvoice {
  id: string;
  orderNumber: number;
  paymentMethod: string | null;
  payments: { method: string; amount: number }[];
  discount: number;
  shipping: number;
  recipient: FiscalRecipient | null;
  items: FiscalItemInput[];
}

const ORDER_FOR_INVOICE_SELECT = `
  id, order_number, payment_method, discount, shipping,
  order_payments ( method, amount ),
  customers ( name, document, email, ie_status, state_registration, zip_code, address, number, complement,
              neighborhood, city, state, city_code ),
  order_items ( product_id, product_name, sku, quantity, unit_price, discount,
                products ( barcode, ncm, cest, unit, origin, icms_st ) )
`;

const first = <T,>(value: One<T>): T | null => (Array.isArray(value) ? (value[0] ?? null) : value);

type CustomerText = Record<Exclude<keyof CustomerRow, "ie_status">, string>;

/** Campos do cliente com texto vazio no lugar de `null`. */
function customerText(row: CustomerRow): CustomerText {
  return Object.fromEntries(Object.entries(row).map(([key, value]) => [key, value ?? ""])) as CustomerText;
}

function mapRecipient(row: CustomerRow | null): FiscalRecipient | null {
  if (!row) return null;

  const text = customerText(row);
  const hasAddress = Boolean(text.address || text.zip_code || text.city);

  return {
    name: text.name,
    document: text.document,
    ieStatus: row.ie_status ?? "non_contributor",
    stateRegistration: text.state_registration,
    email: text.email,
    address: hasAddress
      ? {
          street: text.address,
          number: text.number,
          complement: text.complement,
          district: text.neighborhood,
          cityCode: text.city_code,
          city: text.city,
          state: text.state.toUpperCase(),
          zipCode: text.zip_code,
        }
      : null,
  };
}

function mapItem(row: OrderItemRow): FiscalItemInput {
  const product = first(row.products);

  return {
    productId: row.product_id,
    sku: row.sku ?? "",
    name: row.product_name,
    barcode: product?.barcode ?? null,
    ncm: product?.ncm ?? null,
    cest: product?.cest ?? null,
    unit: product?.unit ?? "UN",
    origin: product?.origin ?? 0,
    icmsSt: product?.icms_st ?? false,
    quantity: Number(row.quantity),
    unitPrice: Number(row.unit_price),
    discount: Number(row.discount ?? 0),
  };
}

export async function findOrderForInvoice(organizationId: string, orderId: string): Promise<OrderForInvoice | null> {
  const { data, error } = await supabase
    .from("orders")
    .select(ORDER_FOR_INVOICE_SELECT)
    .eq("organization_id", organizationId)
    .eq("id", orderId)
    .maybeSingle();

  throwIfError(error, "Não foi possível carregar o pedido para a nota");
  if (!data) return null;

  const row = data as unknown as OrderRow;

  return {
    id: row.id,
    orderNumber: row.order_number,
    paymentMethod: row.payment_method,
    payments: (row.order_payments ?? []).map((payment) => ({ method: payment.method, amount: Number(payment.amount) })),
    discount: Number(row.discount ?? 0),
    shipping: Number(row.shipping ?? 0),
    recipient: mapRecipient(first(row.customers)),
    items: (row.order_items ?? []).map(mapItem),
  };
}
