import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";

import type { TenantScope } from "@/features/organization/organization.types";
import type {
  OrderCreateCustomer,
  OrderCreateProduct,
} from "@/features/orders/orders.types";

/** Clientes disponíveis para escolher no novo pedido. */
export async function findOrderCustomers(
  scope: TenantScope,
): Promise<OrderCreateCustomer[]> {
  const { data, error } = await supabase
    .from("customers")
    .select("id, name, email, phone, document")
    .eq("organization_id", scope.organizationId)
    .order("name", { ascending: true });

  throwIfError(error, "Não foi possível carregar os clientes");

  return data ?? [];
}

/** Produtos ativos que podem ser vendidos. */
export async function findSellableProducts(
  scope: TenantScope,
): Promise<OrderCreateProduct[]> {
  const { data, error } = await supabase
    .from("products")
    .select("id, name, sku, barcode, price, stock")
    .eq("organization_id", scope.organizationId)
    .eq("status", "active")
    // Produto com variações não se vende direto: vende-se a variação.
    .eq("has_variations", false)
    .order("name", { ascending: true });

  throwIfError(error, "Não foi possível carregar os produtos");

  return (data ?? []).map((product) => ({
    ...product,
    price: Number(product.price),
  }));
}
