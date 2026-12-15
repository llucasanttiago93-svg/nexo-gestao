import { getCustomers } from "@/features/customers/services/customers.service";
import { getOrders } from "@/features/orders/services/orders.read.service";
import { getProducts } from "@/features/products/services/products.service";
import { formatMoneyBRL } from "@/utils/decimal";

import type { SearchResult } from "@/features/search/search.rules";

export interface SearchScope {
  products: boolean;
  customers: boolean;
  orders: boolean;
}

const LIMIT = 5;

async function searchProducts(term: string): Promise<SearchResult[]> {
  // Só os ativos: os inativos (ex.: itens das notas de fornecedor) escondiam os produtos vendidos.
  const { products } = await getProducts({ search: term, status: "active", pageSize: LIMIT });
  return products.map((product) => ({
    // Variação abre o produto principal, onde ficam as variações.
    kind: "product", id: product.id, title: product.name, to: `/products/${product.parentId ?? product.id}/edit`,
    detail: `${product.sku} · ${formatMoneyBRL(product.price)} · estoque ${product.stock}`,
  }));
}

async function searchCustomers(term: string): Promise<SearchResult[]> {
  const { customers } = await getCustomers({ search: term, pageSize: LIMIT });
  return customers.map((customer) => ({
    kind: "customer", id: customer.id, title: customer.name, to: `/customers/${customer.id}/edit`,
    detail: [customer.phone, customer.document].filter(Boolean).join(" · ") || "Cliente",
  }));
}

async function searchOrders(term: string): Promise<SearchResult[]> {
  const { orders } = await getOrders({ search: term, pageSize: LIMIT });
  return orders.map((order) => ({
    kind: "order", id: order.id, title: `Pedido #${order.orderNumber}`, to: `/orders/${order.id}`,
    detail: `${order.customerName} · ${formatMoneyBRL(order.total)}`,
  }));
}

/** Procura ao mesmo tempo em pedidos, clientes e produtos; uma parte que falhar não derruba as outras. */
export async function searchEverything(term: string, scope: SearchScope): Promise<SearchResult[]> {
  const clean = term.trim();
  if (clean.length < 2) return [];
  const tasks = [
    scope.orders ? searchOrders(clean) : Promise.resolve([]),
    scope.customers ? searchCustomers(clean) : Promise.resolve([]),
    scope.products ? searchProducts(clean) : Promise.resolve([]),
  ];
  const settled = await Promise.allSettled(tasks);
  return settled.flatMap((result) => (result.status === "fulfilled" ? result.value : []));
}
