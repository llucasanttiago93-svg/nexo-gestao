/** Áreas do sistema que podem ser liberadas por plano (tabela `modules`). */
export type ModuleSlug =
  | "dashboard"
  | "customers"
  | "products"
  | "orders"
  | "finance"
  | "reports"
  | "users"
  | "pos"
  | "purchases"
  | "invoices"
  | "marketplaces"
  | "shipping"
  | "ai";

export type SubscriptionStatus = "trialing" | "active" | "past_due" | "canceled";

export interface PlanModule {
  slug: ModuleSlug;
  name: string;
}

export interface Plan {
  slug: string;
  name: string;
  description: string | null;
  priceCents: number;
  maxUsers: number | null;
  maxProducts: number | null;
  maxOrdersPerMonth: number | null;
  modules: PlanModule[];
}

export interface Subscription {
  planSlug: string;
  planName: string;
  status: SubscriptionStatus;
  trialEndsAt: string | null;
  currentPeriodEndsAt: string | null;
  modules: ModuleSlug[];
}

/**
 * O que a empresa atual pode usar.
 * `controlled = false` quando o banco ainda não tem as tabelas de planos
 * (migração 020 não aplicada): nesse caso tudo fica liberado.
 */
export interface SubscriptionAccess {
  controlled: boolean;
  isActive: boolean;
  subscription: Subscription | null;
}

/** Recursos com limite por plano (migração 021). */
export type PlanResource = "products" | "orders" | "users";

/** Quanto a empresa usa de um recurso e o limite do plano (`null` = sem limite). */
export interface ResourceUsage {
  resource: PlanResource;
  used: number;
  limit: number | null;
}
