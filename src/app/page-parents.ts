import { matchPath } from "react-router-dom";

export interface PageParent {
  to: string;
  label: string;
}

/**
 * Telas que ficam "dentro" de outra: o layout mostra "← Voltar para <label>" no topo.
 * A ordem importa: a primeira que combinar vale ("/orders/new" antes de "/orders/:id").
 */
const PAGE_PARENTS: [pattern: string, parent: PageParent][] = [
  ["/products/new", { to: "/products", label: "Produtos" }],
  ["/products/import", { to: "/products", label: "Produtos" }],
  ["/products/categories", { to: "/products", label: "Produtos" }],
  ["/products/labels", { to: "/products", label: "Produtos" }],
  ["/products/stock-count", { to: "/inventory", label: "Estoque" }],
  ["/products/:id/edit", { to: "/products", label: "Produtos" }],
  ["/orders/new", { to: "/orders", label: "Pedidos" }],
  ["/orders/:id/edit", { to: "/orders", label: "Pedidos" }],
  ["/orders/:id", { to: "/orders", label: "Pedidos" }],
  ["/invoices/settings", { to: "/invoices", label: "Notas fiscais" }],
  ["/invoices/closing", { to: "/invoices", label: "Notas fiscais" }],
  ["/invoices/:id", { to: "/invoices", label: "Notas fiscais" }],
  ["/customers/new", { to: "/customers", label: "Clientes" }],
  ["/customers/import", { to: "/customers", label: "Clientes" }],
  ["/customers/:id/edit", { to: "/customers", label: "Clientes" }],
  ["/suppliers/new", { to: "/suppliers", label: "Fornecedores" }],
  ["/suppliers/:id/edit", { to: "/suppliers", label: "Fornecedores" }],
  ["/purchases/new", { to: "/purchases", label: "Compras" }],
  ["/purchases/reorder", { to: "/purchases", label: "Compras" }],
  ["/purchases/:id", { to: "/purchases", label: "Compras" }],
  ["/finance/debtors", { to: "/finance", label: "Financeiro" }],
  ["/finance/payment-fees", { to: "/finance", label: "Financeiro" }],
  ["/finance/reconciliation", { to: "/finance", label: "Financeiro" }],
  ["/pos/sessions", { to: "/pos", label: "PDV" }],
  ["/settings/import-bling", { to: "/settings", label: "Configurações" }],
  ["/settings/shipping", { to: "/settings", label: "Configurações" }],
];

/** Para onde o "Voltar" leva nesta tela; `null` nas telas principais do menu. */
export function findPageParent(pathname: string): PageParent | null {
  const found = PAGE_PARENTS.find(([pattern]) => matchPath({ path: pattern, end: true }, pathname));
  return found ? found[1] : null;
}
