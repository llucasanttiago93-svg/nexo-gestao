// Venda em marketplace precisa do intermediador (infIntermed) na NF-e.
// A Dotcompany ainda não confirmou que aceita esse campo: sem ele a nota sairia errada.

import type { ProviderName } from "./provider.types.ts";

export const INTERMEDIARY_NOT_SUPPORTED =
  "Nota de venda feita em marketplace (Mercado Livre, Shopee, TikTok...) ainda não pode sair pela Dotcompany, " +
  "porque ela não envia o marketplace na nota. Por enquanto, emita esta nota pelo painel do marketplace " +
  "ou, se a venda não foi feita em marketplace, escolha outra opção em \"Como foi a venda?\".";

export function hasIntermediary(payload: Record<string, unknown>): boolean {
  return Boolean(payload.infIntermed);
}

/** Mensagem de bloqueio, ou null se o provedor consegue emitir esta nota. */
export function getIntermediaryProblem(provider: ProviderName, payload: Record<string, unknown>): string | null {
  return provider === "dotcompany" && hasIntermediary(payload) ? INTERMEDIARY_NOT_SUPPORTED : null;
}
