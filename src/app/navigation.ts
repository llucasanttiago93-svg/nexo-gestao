import {
  AlertTriangle,
  BarChart3,
  CircleDollarSign,
  CreditCard,
  FileText,
  History,
  LayoutDashboard,
  Package,
  ScanBarcode,
  Settings,
  ShoppingCart,
  ClipboardList,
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

/** Menu principal, usado na barra lateral (computador) e no menu do celular. */
export const MAIN_NAVIGATION: NavigationSection[] = [
  { items: [{ to: "/dashboard", label: "Visão geral", icon: LayoutDashboard, module: "dashboard" }] },
  {
    title: "Vendas",
    items: [
      { to: "/pos", label: "PDV", icon: ScanBarcode, module: "pos", permission: "orders.create" },
      { to: "/orders", label: "Pedidos", icon: ShoppingCart, module: "orders", permission: "orders.view" },
      { to: "/quotes", label: "Orçamentos", icon: ClipboardList, module: "orders", permission: "orders.view" },
      { to: "/invoices", label: "Notas fiscais", icon: FileText, module: "invoices", permission: "invoices.view" },
      { to: "/customers", label: "Clientes", icon: Users, module: "customers", permission: "customers.view" },
    ],
  },
  { title: "Catálogo", items: [{ to: "/products", label: "Produtos", icon: Package, module: "products", permission: "products.view" }] },
  {
    title: "Compras",
    items: [
      { to: "/purchases", label: "Compras", icon: PackagePlus, module: "purchases", permission: "purchases.view" },
      { to: "/suppliers", label: "Fornecedores", icon: Truck, module: "purchases", permission: "purchases.view" },
    ],
  },
  { title: "Financeiro", items: [{ to: "/finance", label: "Financeiro", icon: CircleDollarSign, module: "finance", permission: "finance.view" }] },
  { title: "Análises", items: [{ to: "/reports", label: "Relatórios", icon: BarChart3, module: "reports", permission: "reports.view" }] },
];

/** Itens fixos no rodapé do menu. */
export const FOOTER_NAVIGATION: NavigationItem[] = [
  { to: "/users", label: "Equipe", icon: UserCog, module: "users", permission: "users.view" },
  { to: "/activity", label: "Histórico", icon: History, permission: "settings.view" },
  { to: "/system-errors", label: "Erros do sistema", icon: AlertTriangle, permission: "settings.view" },
  { to: "/subscription", label: "Assinatura", icon: CreditCard },
  { to: "/settings", label: "Configurações", icon: Settings, permission: "settings.view" },
];

/** Atalhos da barra inferior no celular, na ordem em que aparecem (os 4 primeiros visíveis + "Mais"). */
export const MOBILE_TAB_PATHS = ["/dashboard", "/pos", "/orders", "/products", "/finance"];
