import type { ReactElement } from "react";

import { AcceptInvitation } from "@/pages/auth/AcceptInvitation";
import { Login } from "@/pages/auth/Login";
import { CustomerCreate } from "@/pages/customers/CustomerCreate";
import { CustomerEdit } from "@/pages/customers/CustomerEdit";
import { Customers } from "@/pages/customers/Customers";
import { Dashboard } from "@/pages/dashboard/Dashboard";
import { Finance } from "@/pages/finance/Finance";
import { OrderCreate } from "@/pages/orders/OrderCreate";
import { OrderDetails } from "@/pages/orders/OrderDetails";
import { Orders } from "@/pages/orders/Orders";
import { ProductCreate } from "@/pages/products/ProductCreate";
import { ProductEdit } from "@/pages/products/ProductEdit";
import { Products } from "@/pages/products/Products";
import Reports from "@/pages/reports/Reports";
import Settings from "@/pages/settings/Settings";
import { Subscription } from "@/pages/subscription/Subscription";
import { Users } from "@/pages/users/Users";

import type { ModuleSlug } from "@/features/subscription/subscription.types";

export interface AppRoute {
  path: string;
  element: ReactElement;
}

export interface ProtectedAppRoute extends AppRoute {
  /** Título exibido no cabeçalho e no breadcrumb. */
  title: string;
  /** Módulo do plano necessário para abrir a tela. */
  module?: ModuleSlug;
  /** Continua acessível com a assinatura vencida. */
  allowWhenInactive?: boolean;
}

/** Rotas abertas, sem layout e sem exigir login. */
export const publicRoutes: AppRoute[] = [
  { path: "/login", element: <Login /> },
  { path: "/accept-invitation", element: <AcceptInvitation /> },
];

/** Rotas que exigem login e usam o layout da aplicação. */
export const protectedRoutes: ProtectedAppRoute[] = [
  { path: "/dashboard", title: "Visão geral", module: "dashboard", element: <Dashboard /> },

  { path: "/products", title: "Produtos", module: "products", element: <Products /> },
  { path: "/products/new", title: "Novo produto", module: "products", element: <ProductCreate /> },
  { path: "/products/:id/edit", title: "Editar produto", module: "products", element: <ProductEdit /> },

  { path: "/orders", title: "Pedidos", module: "orders", element: <Orders /> },
  { path: "/orders/new", title: "Novo pedido", module: "orders", element: <OrderCreate /> },
  { path: "/orders/:id", title: "Detalhes do pedido", module: "orders", element: <OrderDetails /> },

  { path: "/customers", title: "Clientes", module: "customers", element: <Customers /> },
  { path: "/customers/new", title: "Novo cliente", module: "customers", element: <CustomerCreate /> },
  { path: "/customers/:id/edit", title: "Editar cliente", module: "customers", element: <CustomerEdit /> },

  { path: "/finance", title: "Financeiro", module: "finance", element: <Finance /> },
  { path: "/reports", title: "Relatórios", module: "reports", element: <Reports /> },
  { path: "/users", title: "Usuários", module: "users", element: <Users /> },
  { path: "/settings", title: "Configurações", allowWhenInactive: true, element: <Settings /> },
  { path: "/subscription", title: "Assinatura", allowWhenInactive: true, element: <Subscription /> },
];
