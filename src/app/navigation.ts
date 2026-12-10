import {
  BarChart3,
  CircleDollarSign,
  CreditCard,
  LayoutDashboard,
  Package,
  Settings,
  ShoppingCart,
  UserCog,
  Users,
  type LucideIcon,
} from "lucide-react";

import type { ModuleSlug } from "@/features/subscription/subscription.types";

export interface NavigationItem {
  to: string;
  label: string;
  icon: LucideIcon;
  /** Módulo do plano que libera o item; sem módulo, sempre aparece. */
  module?: ModuleSlug;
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
      { to: "/orders", label: "Pedidos", icon: ShoppingCart, module: "orders" },
      { to: "/customers", label: "Clientes", icon: Users, module: "customers" },
    ],
  },
  { title: "Catálogo", items: [{ to: "/products", label: "Produtos", icon: Package, module: "products" }] },
  { title: "Financeiro", items: [{ to: "/finance", label: "Financeiro", icon: CircleDollarSign, module: "finance" }] },
  { title: "Análises", items: [{ to: "/reports", label: "Relatórios", icon: BarChart3, module: "reports" }] },
];

/** Itens fixos no rodapé do menu. */
export const FOOTER_NAVIGATION: NavigationItem[] = [
  { to: "/users", label: "Equipe", icon: UserCog, module: "users" },
  { to: "/subscription", label: "Assinatura", icon: CreditCard },
  { to: "/settings", label: "Configurações", icon: Settings },
];
