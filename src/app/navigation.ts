import {
  AlertTriangle,
  Archive,
  Barcode,
  Boxes,
  HandCoins,
  Landmark,
  Lightbulb,
  ListChecks,
  Tags,
  BarChart3,
  CircleDollarSign,
  CreditCard,
  FileText,
  History,
  LayoutDashboard,
  Package,
  Percent,
  ScanBarcode,
  Settings,
  ShoppingCart,
  UserCog,
  Users,
  PackagePlus,
  Truck,
  type LucideIcon,
} from "lucide-react";

import type { PermissionKey } from "@/features/permissions/permissions.types";
import type { ModuleSlug } from "@/features/subscription/subscription.types";

export interface NavigationItem {
  to: string;
  label: string;
  /** Nome curto para a barra do celular (quando o nome completo não cabe). */
  shortLabel?: string;
  icon: LucideIcon;
  /** Módulo do plano que libera o item; sem módulo, sempre aparece. */
  module?: ModuleSlug;
  /** Permissão do papel que libera o item; sem permissão, sempre aparece. */
  permission?: PermissionKey;
}

export interface NavigationSection {
  /** Sem título: itens soltos no topo do menu. */
  title?: string;
  items: NavigationItem[];
}

/** Menu principal: no alto da tela (computador, como no Bling) e na gaveta do celular. Agrupado como no dia a dia da loja. */
export const MAIN_NAVIGATION: NavigationSection[] = [
  { items: [{ to: "/dashboard", label: "Visão geral", icon: LayoutDashboard, module: "dashboard" }] },
  {
    title: "Vendas",
    items: [
      { to: "/pos", label: "PDV (frente de caixa)", shortLabel: "PDV", icon: ScanBarcode, module: "pos", permission: "orders.create" },
      { to: "/pos/sessions", label: "Caixas fechados", icon: Archive, module: "pos", permission: "orders.view" },
      { to: "/orders", label: "Pedidos de venda", shortLabel: "Pedidos", icon: ShoppingCart, module: "orders", permission: "orders.view" },
      { to: "/invoices", label: "Notas fiscais", icon: FileText, module: "invoices", permission: "invoices.view" },
    ],
  },
  {
    title: "Cadastros",
    items: [
      { to: "/customers", label: "Clientes", icon: Users, module: "customers", permission: "customers.view" },
      { to: "/products", label: "Produtos", icon: Package, module: "products", permission: "products.view" },
      { to: "/products/categories", label: "Categorias", icon: Tags, module: "products", permission: "products.view" },
      { to: "/suppliers", label: "Fornecedores", icon: Truck, module: "purchases", permission: "purchases.view" },
    ],
  },
  {
    title: "Estoque e compras",
    items: [
      { to: "/inventory", label: "Estoque", icon: Boxes, module: "products", permission: "products.view" },
      { to: "/products/labels", label: "Etiquetas de preço", icon: Barcode, module: "products", permission: "products.view" },
      { to: "/products/stock-count", label: "Contagem de estoque", icon: ListChecks, module: "products", permission: "inventory.edit" },
      { to: "/purchases", label: "Compras", icon: PackagePlus, module: "purchases", permission: "purchases.view" },
      { to: "/purchases/reorder", label: "O que comprar", icon: Lightbulb, module: "purchases", permission: "purchases.view" },
    ],
  },
  {
    title: "Financeiro",
    items: [
      { to: "/finance", label: "Contas e lançamentos", shortLabel: "Financeiro", icon: CircleDollarSign, module: "finance", permission: "finance.view" },
      { to: "/finance/debtors", label: "Quem está devendo", icon: HandCoins, module: "finance", permission: "finance.view" },
      { to: "/finance/payment-fees", label: "Taxas de pagamento", icon: Percent, module: "finance", permission: "finance.edit" },
      { to: "/finance/reconciliation", label: "Conferir extrato", icon: Landmark, module: "finance", permission: "finance.create" },
      { to: "/reports", label: "Relatórios", icon: BarChart3, module: "reports", permission: "reports.view" },
    ],
  },
];

/**
 * Qual item do menu fica destacado: o de caminho mais específico que bate com a página.
 * Ex.: em /products/categories destaca "Categorias", não "Produtos"; em /products/123/edit destaca "Produtos".
 */
export function findActivePath(pathname: string, paths: string[]): string | null {
  const matches = paths.filter((path) => pathname === path || pathname.startsWith(`${path}/`));
  return matches.sort((a, b) => b.length - a.length)[0] ?? null;
}

/** Equipe e configurações: no menu do nome do usuário (computador) e no fim da gaveta (celular). */
export const FOOTER_NAVIGATION: NavigationItem[] = [
  { to: "/users", label: "Equipe", icon: UserCog, module: "users", permission: "users.view" },
  { to: "/settings", label: "Configurações", icon: Settings, permission: "settings.view" },
];

/** Usados de vez em quando: ficam no menu do nome do usuário, no canto de cima. */
export const ACCOUNT_NAVIGATION: NavigationItem[] = [
  { to: "/subscription", label: "Assinatura", icon: CreditCard },
  { to: "/activity", label: "Histórico", icon: History, permission: "settings.view" },
  { to: "/system-errors", label: "Erros do sistema", icon: AlertTriangle, permission: "settings.view" },
];

/** Atalhos da barra inferior no celular, na ordem em que aparecem (os 4 primeiros visíveis + "Mais"). */
export const MOBILE_TAB_PATHS = ["/dashboard", "/pos", "/orders", "/products", "/finance"];
