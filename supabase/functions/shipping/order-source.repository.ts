// Dados do pedido para a etiqueta: destinatário, itens, nota fiscal e o remetente (a empresa).

import type { SupabaseClient } from "@supabase/supabase-js";

import { ShippingError } from "./errors.ts";

import type { ContentItem, Party } from "./provider.types.ts";

const ADDRESS_COLUMNS = "name, document, phone, email, zip_code, address, number, complement, neighborhood, city, state";

interface AddressRow {
  name: string | null;
  document: string | null;
  phone: string | null;
  email: string | null;
  zip_code: string | null;
  address: string | null;
  number: string | null;
  complement: string | null;
  neighborhood: string | null;
  city: string | null;
  state: string | null;
}

interface OrderRow {
  id: string;
  order_number: number;
  customers: AddressRow | AddressRow[] | null;
  order_items: { product_name: string; quantity: number; total_price: number | string }[];
}

export interface OrderForLabel {
  id: string;
  orderNumber: number;
  recipient: Party | null;
  items: ContentItem[];
  invoice: { number: number | null; accessKey: string } | null;
}

function fail(context: string, error: unknown): never {
  console.error(context, error);
  throw new ShippingError("Não foi possível ler o pedido. O responsável pelo sistema foi avisado.", 500);
}

export function toParty(row: AddressRow): Party {
  return {
    name: row.name ?? "",
    document: row.document,
    phone: row.phone,
    email: row.email,
    zipCode: row.zip_code,
    street: row.address,
    number: row.number,
    complement: row.complement,
    district: row.neighborhood,
    city: row.city,
    state: row.state,
  };
}

async function findInvoice(admin: SupabaseClient, organizationId: string, orderId: string) {
  const { data, error } = await admin
    .from("fiscal_documents")
    .select("number, access_key")
    .eq("organization_id", organizationId)
    .eq("order_id", orderId)
    .eq("model", "nfe")
    .eq("status", "authorized")
    // Nota do ambiente de teste não vale para os Correios.
    .eq("environment", "production")
    .not("access_key", "is", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) fail("Erro ao ler a nota do pedido", error);
  const row = data as { number: number | null; access_key: string } | null;
  return row ? { number: row.number, accessKey: row.access_key } : null;
}

export async function findOrderForLabel(admin: SupabaseClient, organizationId: string, orderId: string): Promise<OrderForLabel> {
  const { data, error } = await admin
    .from("orders")
    .select(`id, order_number, customers (${ADDRESS_COLUMNS}), order_items (product_name, quantity, total_price)`)
    .eq("organization_id", organizationId)
    .eq("id", orderId)
    .maybeSingle();
  if (error) fail("Erro ao ler o pedido", error);
  if (!data) throw new ShippingError("Pedido não encontrado.", 404);

  const order = data as OrderRow;
  const customer = Array.isArray(order.customers) ? order.customers[0] : order.customers;
  return {
    id: order.id,
    orderNumber: order.order_number,
    recipient: customer ? toParty(customer) : null,
    items: order.order_items.map((item) => ({ name: item.product_name, quantity: item.quantity, total: Number(item.total_price) })),
    invoice: await findInvoice(admin, organizationId, orderId),
  };
}

export async function findSender(admin: SupabaseClient, organizationId: string): Promise<Party> {
  const { data, error } = await admin.from("company_profiles").select(ADDRESS_COLUMNS).eq("organization_id", organizationId).maybeSingle();
  if (error) fail("Erro ao ler o perfil da empresa", error);
  if (!data) throw new ShippingError("Preencha o Perfil da empresa (Configurações) com o endereço de onde sai a mercadoria.");
  return toParty(data as AddressRow);
}
