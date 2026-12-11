// Marketplaces (intermediadores da venda na NF-e). Funções puras.

import { digitsOnly, isValidCnpj } from "@/utils/documents";

import type { FiscalIntermediary } from "@/features/fiscal/fiscal.draft.types";
import type { FiscalMarketplace } from "@/features/fiscal/fiscal.types";

export interface MarketplaceInput {
  name: string;
  cnpj: string;
  sellerId: string;
}

export const MAX_MARKETPLACES = 20;

/** O que está errado no cadastro do marketplace, ou null. */
export function getMarketplaceProblem(input: MarketplaceInput, existing: FiscalMarketplace[]): string | null {
  if (!input.name.trim()) return "Informe o nome do marketplace (ex.: Mercado Livre).";
  if (!isValidCnpj(input.cnpj)) return "Confira o CNPJ do marketplace. Ele aparece no painel do vendedor ou no contrato.";
  if (!input.sellerId.trim()) return "Informe o nome ou código da sua loja no marketplace.";
  if (input.sellerId.trim().length > 60) return "O nome da loja pode ter no máximo 60 letras.";
  if (existing.length >= MAX_MARKETPLACES) return "Você já cadastrou o máximo de marketplaces.";
  return null;
}

export function addMarketplace(list: FiscalMarketplace[], input: MarketplaceInput, id: string): FiscalMarketplace[] {
  return [...list, { id, name: input.name.trim(), cnpj: digitsOnly(input.cnpj), sellerId: input.sellerId.trim() }];
}

export function removeMarketplace(list: FiscalMarketplace[], id: string): FiscalMarketplace[] {
  return list.filter((item) => item.id !== id);
}

/** Intermediador que vai na nota, a partir do marketplace escolhido. */
export function toIntermediary(list: FiscalMarketplace[], id: string | null | undefined): FiscalIntermediary | null {
  const marketplace = id ? list.find((item) => item.id === id) : undefined;
  return marketplace ? { cnpj: marketplace.cnpj, sellerId: marketplace.sellerId } : null;
}
