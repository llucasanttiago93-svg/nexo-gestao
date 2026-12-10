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
import { Users } from "@/pages/users/Users";

export interface AppRoute {
  path: string;
  element: ReactElement;
}

export interface ProtectedAppRoute extends AppRoute {
  /** Título exibido no cabeçalho e no breadcrumb. */
  title: string;
}

/** Rotas abertas, sem layout e sem exigir login. */
export const publicRoutes: AppRoute[] = [
  { path: "/login", element: <Login /> },
  { path: "/accept-invitation", element: <AcceptInvitation /> },
];

/** Rotas que exigem login e usam o layout da aplicação. */
export const protectedRoutes: ProtectedAppRoute[] = [
  { path: "/dashboard", title: "Visão geral", element: <Dashboard /> },

  { path: "/products", title: "Produtos", element: <Products /> },
  { path: "/products/new", title: "Novo produto", element: <ProductCreate /> },
  { path: "/products/:id/edit", title: "Editar produto", element: <ProductEdit /> },

  { path: "/orders", title: "Pedidos", element: <Orders /> },
  { path: "/orders/new", title: "Novo pedido", element: <OrderCreate /> },
  { path: "/orders/:id", title: "Detalhes do pedido", element: <OrderDetails /> },

  { path: "/customers", title: "Clientes", element: <Customers /> },
  { path: "/customers/new", title: "Novo cliente", element: <CustomerCreate /> },
  { path: "/customers/:id/edit", title: "Editar cliente", element: <CustomerEdit /> },

  { path: "/finance", title: "Financeiro", element: <Finance /> },
  { path: "/reports", title: "Relatórios", element: <Reports /> },
  { path: "/users", title: "Usuários", element: <Users /> },
  { path: "/settings", title: "Configurações", element: <Settings /> },
];
