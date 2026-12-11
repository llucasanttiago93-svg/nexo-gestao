import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";

import type {
  ModuleSlug,
  Plan,
  Subscription,
  SubscriptionStatus,
} from "@/features/subscription/subscription.types";

interface PlanModuleRow {
  module_slug: ModuleSlug;
  modules: { name: string } | null;
}

interface PlanRow {
  slug: string;
  name: string;
  description: string | null;
  price_cents: number;
  max_users: number | null;
  max_products: number | null;
  max_orders_per_month: number | null;
  plan_modules: PlanModuleRow[];
}

interface SubscriptionRow {
  plan_slug: string;
  status: SubscriptionStatus;
  trial_ends_at: string | null;
  current_period_ends_at: string | null;
  plans: Pick<PlanRow, "name" | "plan_modules"> | null;
}

/** Códigos de "tabela não existe" (migração de planos ainda não aplicada). */
const MISSING_TABLE_CODES = ["42P01", "PGRST205", "PGRST200"];

function isMissingTable(error: { code?: string } | null): boolean {
  return Boolean(error?.code && MISSING_TABLE_CODES.includes(error.code));
}

const PLAN_SELECT =
  "slug, name, description, price_cents, max_users, max_products, max_orders_per_month, plan_modules(module_slug, modules(name))";

function mapPlan(row: PlanRow): Plan {
  return {
    slug: row.slug,
    name: row.name,
    description: row.description,
    priceCents: row.price_cents,
    maxUsers: row.max_users,
    maxProducts: row.max_products,
    maxOrdersPerMonth: row.max_orders_per_month,
    modules: row.plan_modules.map((module) => ({
      slug: module.module_slug,
      name: module.modules?.name ?? module.module_slug,
    })),
  };
}

/**
 * Assinatura da empresa. Devolve `undefined` se o banco ainda não tem as
 * tabelas de planos, e `null` se a empresa não tem assinatura.
 */
export async function findSubscription(organizationId: string): Promise<Subscription | null | undefined> {
  const { data, error } = await supabase
    .from("organization_subscriptions")
    .select("plan_slug, status, trial_ends_at, current_period_ends_at, plans(name, plan_modules(module_slug, modules(name)))")
    .eq("organization_id", organizationId)
    .maybeSingle();

  if (isMissingTable(error)) return undefined;
  throwIfError(error, "Não foi possível carregar a assinatura");
  if (!data) return null;

  const row = data as unknown as SubscriptionRow;

  return {
    planSlug: row.plan_slug,
    planName: row.plans?.name ?? row.plan_slug,
    status: row.status,
    trialEndsAt: row.trial_ends_at,
    currentPeriodEndsAt: row.current_period_ends_at,
    modules: (row.plans?.plan_modules ?? []).map((module) => module.module_slug),
  };
}

/** Planos à venda, do mais barato ao mais completo. */
export async function findPublicPlans(): Promise<Plan[]> {
  const { data, error } = await supabase
    .from("plans")
    .select(PLAN_SELECT)
    .eq("is_public", true)
    .order("sort_order", { ascending: true });

  if (isMissingTable(error)) return [];
  throwIfError(error, "Não foi possível carregar os planos");

  return ((data ?? []) as unknown as PlanRow[]).map(mapPlan);
}
