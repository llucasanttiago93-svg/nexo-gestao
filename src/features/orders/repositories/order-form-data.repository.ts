import { throwIfError } from "@/lib/database-error";
import { fetchAllPages } from "@/lib/fetch-all";
import { supabase } from "@/lib/supabase";
import { joinAddress } from "@/utils/address";

import type { TenantScope } from "@/features/organization/organization.types";
import type {
  OrderCreateCustomer,
  OrderCreateProduct,
} from "@/features/orders/orders.types";

/** Clientes disponíveis para escolher no novo pedido (todos, não só os primeiros 1.000). */
export async function findOrderCustomers(
  scope: TenantScope,
): Promise<OrderCreateCustomer[]> {
  const { data, error } = await fetchAllPages((from, to) =>
    supabase
      .from("customers")
      .select("id, name, email, phone, document, zip_code, address, number, neighborhood, city, state")
      .eq("organization_id", scope.organizationId)
      .order("name", { ascending: true })
      .order("id", { ascending: true })
      .range(from, to),
  );

  throwIfError(error, "Não foi possível carregar os clientes");

  return data.map(({ zip_code: zipCode, address, number, neighborhood, city, state, ...customer }) => ({
    ...customer,
    zipCode,
    address: joinAddress({ street: address, number, district: neighborhood, city, state }),
  }));
}

/** Produtos ativos que podem ser vendidos. */
export async function findSellableProducts(
  scope: TenantScope,
): Promise<OrderCreateProduct[]> {
  const { data, error } = await fetchAllPages((from, to) =>
    supabase
      .from("products")
      .select("id, name, sku, barcode, price, stock")
      .eq("organization_id", scope.organizationId)
      .eq("status", "active")
      // Produto com variações não se vende direto: vende-se a variação.
      .eq("has_variations", false)
      .order("name", { ascending: true })
      .order("id", { ascending: true })
      .range(from, to),
  );

  throwIfError(error, "Não foi possível carregar os produtos");

  return data.map((product) => ({
    ...product,
    price: Number(product.price),
  }));
}
