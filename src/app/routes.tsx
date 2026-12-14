import type { ReactElement } from "react";

import { Activity } from "@/pages/activity/Activity";
import { AcceptInvitation } from "@/pages/auth/AcceptInvitation";
import { Login } from "@/pages/auth/Login";
import { CustomerImport } from "@/pages/customers/CustomerImport";
import { CustomerCreate } from "@/pages/customers/CustomerCreate";
import { CustomerEdit } from "@/pages/customers/CustomerEdit";
import { Customers } from "@/pages/customers/Customers";
import { StockCount } from "@/pages/products/StockCount";
import { Inventory } from "@/pages/inventory/Inventory";
import { PurchaseCreate } from "@/pages/purchases/PurchaseCreate";
import { PurchaseReorder } from "@/pages/purchases/PurchaseReorder";
import { QuoteCreate } from "@/pages/quotes/QuoteCreate";
import { QuoteDetails } from "@/pages/quotes/QuoteDetails";
import { Quotes } from "@/pages/quotes/Quotes";
import { PurchaseDetails } from "@/pages/purchases/PurchaseDetails";
import { Purchases } from "@/pages/purchases/Purchases";
import { SupplierCreate } from "@/pages/suppliers/SupplierCreate";
import { SupplierEdit } from "@/pages/suppliers/SupplierEdit";
import { Suppliers } from "@/pages/suppliers/Suppliers";
import { Dashboard } from "@/pages/dashboard/Dashboard";
import { Finance } from "@/pages/finance/Finance";
import { Debtors } from "@/pages/finance/Debtors";
import { PaymentFees } from "@/pages/finance/PaymentFees";
import { BankReconciliation } from "@/pages/finance/BankReconciliation";
import { InvoiceDetails } from "@/pages/invoices/InvoiceDetails";
import { Invoices } from "@/pages/invoices/Invoices";
import { InvoiceClosing } from "@/pages/invoices/InvoiceClosing";
import { InvoiceSettings } from "@/pages/invoices/InvoiceSettings";
import { OrderCreate } from "@/pages/orders/OrderCreate";
import { OrderDetails } from "@/pages/orders/OrderDetails";
import { Orders } from "@/pages/orders/Orders";
import { ProductCreate } from "@/pages/products/ProductCreate";
import { ProductEdit } from "@/pages/products/ProductEdit";
import { Pos } from "@/pages/pos/Pos";
import { PosSessions } from "@/pages/pos/PosSessions";
import { ProductImport } from "@/pages/products/ProductImport";
import { ProductLabels } from "@/pages/products/ProductLabels";
import { ProductCategories } from "@/pages/products/ProductCategories";
import { Products } from "@/pages/products/Products";
import Reports from "@/pages/reports/Reports";
import Settings from "@/pages/settings/Settings";
import { BlingImport } from "@/pages/settings/BlingImport";
import { Subscription } from "@/pages/subscription/Subscription";
import { SystemErrors } from "@/pages/system-errors/SystemErrors";
import { Users } from "@/pages/users/Users";

import type { PermissionKey } from "@/features/permissions/permissions.types";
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
  /** Permissão do papel do usuário necessária para abrir a tela. */
  permission?: PermissionKey;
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

  { path: "/products", title: "Produtos", module: "products", permission: "products.view", element: <Products /> },
  { path: "/products/new", title: "Novo produto", module: "products", permission: "products.create", element: <ProductCreate /> },
  { path: "/products/categories", title: "Categorias de produtos", module: "products", permission: "products.view", element: <ProductCategories /> },
  { path: "/products/import", title: "Importar produtos", module: "products", permission: "products.create", element: <ProductImport /> },
  { path: "/products/labels", title: "Etiquetas de preço", module: "products", permission: "products.view", element: <ProductLabels /> },
  { path: "/inventory", title: "Estoque", module: "products", permission: "products.view", element: <Inventory /> },
  { path: "/products/stock-count", title: "Contagem de estoque", module: "products", permission: "inventory.edit", element: <StockCount /> },
  { path: "/products/:id/edit", title: "Editar produto", module: "products", permission: "products.edit", element: <ProductEdit /> },

  { path: "/pos", title: "PDV", module: "pos", permission: "orders.create", element: <Pos /> },
  { path: "/pos/sessions", title: "Caixas fechados", module: "pos", permission: "orders.view", element: <PosSessions /> },
  { path: "/orders", title: "Pedidos", module: "orders", permission: "orders.view", element: <Orders /> },
  { path: "/orders/new", title: "Novo pedido", module: "orders", permission: "orders.create", element: <OrderCreate /> },
  { path: "/orders/:id", title: "Detalhes do pedido", module: "orders", permission: "orders.view", element: <OrderDetails /> },
  { path: "/quotes", title: "Orçamentos", module: "orders", permission: "orders.view", element: <Quotes /> },
  { path: "/quotes/new", title: "Novo orçamento", module: "orders", permission: "orders.create", element: <QuoteCreate /> },
  { path: "/quotes/:id", title: "Orçamento", module: "orders", permission: "orders.view", element: <QuoteDetails /> },

  { path: "/invoices", title: "Notas fiscais", module: "invoices", permission: "invoices.view", element: <Invoices /> },
  { path: "/invoices/settings", title: "Configurar nota fiscal", module: "invoices", permission: "invoices.edit", element: <InvoiceSettings /> },
  { path: "/invoices/closing", title: "Fechamento do mês", module: "invoices", permission: "invoices.view", element: <InvoiceClosing /> },
  { path: "/invoices/:id", title: "Nota fiscal", module: "invoices", permission: "invoices.view", element: <InvoiceDetails /> },

  { path: "/customers", title: "Clientes", module: "customers", permission: "customers.view", element: <Customers /> },
  { path: "/customers/import", title: "Importar clientes", module: "customers", permission: "customers.create", element: <CustomerImport /> },
  { path: "/customers/new", title: "Novo cliente", module: "customers", permission: "customers.create", element: <CustomerCreate /> },
  { path: "/customers/:id/edit", title: "Editar cliente", module: "customers", permission: "customers.edit", element: <CustomerEdit /> },

  { path: "/purchases", title: "Compras", module: "purchases", permission: "purchases.view", element: <Purchases /> },
  { path: "/purchases/new", title: "Nova compra", module: "purchases", permission: "purchases.create", element: <PurchaseCreate /> },
  { path: "/purchases/reorder", title: "O que comprar", module: "purchases", permission: "purchases.view", element: <PurchaseReorder /> },
  { path: "/purchases/:id", title: "Detalhes da compra", module: "purchases", permission: "purchases.view", element: <PurchaseDetails /> },
  { path: "/suppliers", title: "Fornecedores", module: "purchases", permission: "purchases.view", element: <Suppliers /> },
  { path: "/suppliers/new", title: "Novo fornecedor", module: "purchases", permission: "purchases.create", element: <SupplierCreate /> },
  { path: "/suppliers/:id/edit", title: "Editar fornecedor", module: "purchases", permission: "purchases.edit", element: <SupplierEdit /> },

  { path: "/finance", title: "Financeiro", module: "finance", permission: "finance.view", element: <Finance /> },
  { path: "/finance/debtors", title: "Quem está devendo", module: "finance", permission: "finance.view", element: <Debtors /> },
  { path: "/finance/payment-fees", title: "Taxas das formas de pagamento", module: "finance", permission: "finance.edit", element: <PaymentFees /> },
  { path: "/finance/reconciliation", title: "Conferir extrato", module: "finance", permission: "finance.create", element: <BankReconciliation /> },
  { path: "/reports", title: "Relatórios", module: "reports", permission: "reports.view", element: <Reports /> },
  { path: "/users", title: "Usuários", module: "users", permission: "users.view", element: <Users /> },
  { path: "/activity", title: "Histórico", permission: "settings.view", element: <Activity /> },
  { path: "/system-errors", title: "Erros do sistema", permission: "settings.view", element: <SystemErrors /> },
  { path: "/settings/import-bling", title: "Trazer dados do Bling", permission: "settings.edit", element: <BlingImport /> },
  { path: "/settings", title: "Configurações", allowWhenInactive: true, permission: "settings.view", element: <Settings /> },
  { path: "/subscription", title: "Assinatura", allowWhenInactive: true, element: <Subscription /> },
];
