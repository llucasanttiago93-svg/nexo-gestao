import type { PlanResource, ResourceUsage } from "@/features/subscription/subscription.types";

export const PLAN_RESOURCES: PlanResource[] = ["products", "orders", "users"];

export const RESOURCE_LABELS: Record<PlanResource, string> = {
  products: "Produtos cadastrados",
  orders: "Pedidos neste mês",
  users: "Usuários (com convites pendentes)",
};

/** Porcentagem usada do limite, de 0 a 100. Sem limite, 0. */
export function getUsagePercent(usage: ResourceUsage): number {
  if (usage.limit === null || usage.limit <= 0) {
    return usage.limit === 0 ? 100 : 0;
  }

  return Math.min(Math.round((usage.used / usage.limit) * 100), 100);
}

/** Situação do uso: normal, perto do limite (80%) ou no limite. */
export function getUsageLevel(usage: ResourceUsage): "ok" | "warning" | "full" {
  if (usage.limit === null) return "ok";
  if (usage.used >= usage.limit) return "full";

  return getUsagePercent(usage) >= 80 ? "warning" : "ok";
}

/** "120 de 300" ou "120 (sem limite)". */
export function formatUsage(usage: ResourceUsage): string {
  return usage.limit === null ? `${usage.used} (sem limite)` : `${usage.used} de ${usage.limit}`;
}
