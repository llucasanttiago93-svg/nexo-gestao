import type {
  ModuleSlug,
  Subscription,
  SubscriptionAccess,
} from "@/features/subscription/subscription.types";

const DAY_MS = 24 * 60 * 60 * 1000;

function isFuture(date: string | null, now: Date): boolean {
  return date !== null && new Date(date).getTime() > now.getTime();
}

/** Assinatura válida: ativa e dentro do período, ou em teste ainda não vencido. */
export function isSubscriptionActive(subscription: Subscription, now = new Date()): boolean {
  if (subscription.status === "active") {
    return subscription.currentPeriodEndsAt === null || isFuture(subscription.currentPeriodEndsAt, now);
  }

  if (subscription.status === "trialing") {
    return isFuture(subscription.trialEndsAt, now);
  }

  return false;
}

/** Dias restantes do teste grátis (arredondado para cima), ou `null` fora do teste. */
export function getTrialDaysLeft(subscription: Subscription | null, now = new Date()): number | null {
  if (!subscription || subscription.status !== "trialing" || !subscription.trialEndsAt) {
    return null;
  }

  const diff = new Date(subscription.trialEndsAt).getTime() - now.getTime();

  return Math.max(Math.ceil(diff / DAY_MS), 0);
}

export function buildAccess(subscription: Subscription | null | undefined, now = new Date()): SubscriptionAccess {
  if (subscription === undefined) {
    return { controlled: false, isActive: true, subscription: null };
  }

  return {
    controlled: true,
    isActive: subscription !== null && isSubscriptionActive(subscription, now),
    subscription,
  };
}

/** O plano da empresa libera este módulo? Sem controle de planos, tudo é liberado. */
export function canAccessModule(access: SubscriptionAccess, module: ModuleSlug): boolean {
  if (!access.controlled) return true;
  if (!access.isActive || !access.subscription) return false;

  return access.subscription.modules.includes(module);
}

/** "R$ 49,90/mês" a partir de centavos. */
export function formatPlanPrice(priceCents: number): string {
  const value = (priceCents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  return `${value}/mês`;
}
