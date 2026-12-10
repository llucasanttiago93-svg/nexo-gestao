import { describe, expect, it } from "vitest";

import {
  buildAccess,
  canAccessModule,
  formatPlanPrice,
  getTrialDaysLeft,
  isSubscriptionActive,
} from "@/features/subscription/subscription.rules";

import type { Subscription } from "@/features/subscription/subscription.types";

const now = new Date("2026-12-10T12:00:00Z");

function assinatura(extra: Partial<Subscription> = {}): Subscription {
  return {
    planSlug: "essencial",
    planName: "Essencial",
    status: "active",
    trialEndsAt: null,
    currentPeriodEndsAt: null,
    modules: ["dashboard", "orders"],
    ...extra,
  };
}

describe("situação da assinatura", () => {
  it("ativa sem vencimento ou dentro do período vale", () => {
    expect(isSubscriptionActive(assinatura(), now)).toBe(true);
    expect(isSubscriptionActive(assinatura({ currentPeriodEndsAt: "2026-12-31T00:00:00Z" }), now)).toBe(true);
    expect(isSubscriptionActive(assinatura({ currentPeriodEndsAt: "2026-12-01T00:00:00Z" }), now)).toBe(false);
  });

  it("teste vale só até o fim do período de teste", () => {
    expect(isSubscriptionActive(assinatura({ status: "trialing", trialEndsAt: "2026-12-20T00:00:00Z" }), now)).toBe(true);
    expect(isSubscriptionActive(assinatura({ status: "trialing", trialEndsAt: "2026-12-09T00:00:00Z" }), now)).toBe(false);
  });

  it("atrasada ou cancelada não vale", () => {
    expect(isSubscriptionActive(assinatura({ status: "past_due" }), now)).toBe(false);
    expect(isSubscriptionActive(assinatura({ status: "canceled" }), now)).toBe(false);
  });

  it("conta os dias restantes do teste", () => {
    expect(getTrialDaysLeft(assinatura({ status: "trialing", trialEndsAt: "2026-12-12T00:00:00Z" }), now)).toBe(2);
    expect(getTrialDaysLeft(assinatura(), now)).toBeNull();
  });
});

describe("acesso aos módulos", () => {
  it("libera só os módulos do plano", () => {
    const access = buildAccess(assinatura(), now);

    expect(canAccessModule(access, "orders")).toBe(true);
    expect(canAccessModule(access, "finance")).toBe(false);
  });

  it("bloqueia tudo com a assinatura vencida", () => {
    const access = buildAccess(assinatura({ status: "canceled" }), now);

    expect(access.isActive).toBe(false);
    expect(canAccessModule(access, "orders")).toBe(false);
  });

  it("sem tabelas de planos no banco, libera tudo", () => {
    expect(canAccessModule(buildAccess(undefined, now), "finance")).toBe(true);
  });

  it("empresa sem assinatura fica bloqueada", () => {
    expect(buildAccess(null, now).isActive).toBe(false);
  });

  it("formata o preço do plano", () => {
    expect(formatPlanPrice(4990)).toMatch(/49,90\/mês$/);
  });
});
