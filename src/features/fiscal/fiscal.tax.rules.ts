import {
  DEFAULT_CONTRIBUTION_RATES,
  IMPORTED_ORIGINS,
  SOUTH_SOUTHEAST_STATES,
  usesNormalIcms,
} from "@/features/fiscal/fiscal.constants";

import type { FiscalModel, IeStatus, TaxRegime } from "@/features/fiscal/fiscal.types";

/** Dados da operação que mudam o imposto. */
export interface TaxContext {
  regime: TaxRegime;
  model: FiscalModel;
  issuerState: string;
  /** Estado do cliente; vazio = mesmo estado da empresa. */
  recipientState: string | null;
  recipientIeStatus: IeStatus;
  /** Alíquota interna de ICMS (regime normal), em %. */
  icmsRate: number;
  /** Alíquota de crédito do Simples (CSOSN 101), em %. 0 = não dá crédito. */
  simplesCreditRate: number;
  pisRate: number | null;
  cofinsRate: number | null;
}

export interface TaxItemInput {
  origin: number;
  /** Valor tributável do item: produtos − desconto + frete. */
  taxableAmount: number;
  /** Produto com substituição tributária (ICMS já pago antes). */
  icmsSt: boolean;
}

export type IcmsResult =
  | { kind: "simples"; csosn: "101" | "102" | "500"; origin: number; creditRate: number; creditValue: number }
  | { kind: "normal"; cst: "00" | "60"; origin: number; base: number; rate: number; value: number };

export interface ContributionResult {
  cst: "01" | "49";
  base: number;
  rate: number;
  value: number;
}

export interface ItemTaxes {
  cfop: string;
  icms: IcmsResult;
  pis: ContributionResult;
  cofins: ContributionResult;
}

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/** Venda para outro estado (só NF-e; NFC-e é sempre dentro do estado). */
export function isInterstate(context: Pick<TaxContext, "model" | "issuerState" | "recipientState">): boolean {
  return context.model === "nfe" && Boolean(context.recipientState) && context.recipientState !== context.issuerState;
}

/** ICMS interestadual: 4% importado; 7% do Sul/Sudeste para N/NE/CO/ES; 12% nos demais. */
export function getInterstateRate(issuerState: string, recipientState: string, origin: number): number {
  if (IMPORTED_ORIGINS.has(origin)) return 4;
  if (SOUTH_SOUTHEAST_STATES.has(issuerState) && !SOUTH_SOUTHEAST_STATES.has(recipientState)) return 7;
  return 12;
}

/** CFOP da venda: 5 = mesmo estado, 6 = outro estado; 405/404 quando o ICMS já foi pago (ST). */
export function getSaleCfop(interstate: boolean, icmsSt: boolean): string {
  if (icmsSt) return interstate ? "6404" : "5405";
  return interstate ? "6102" : "5102";
}

function simplesIcms(context: TaxContext, item: TaxItemInput): IcmsResult {
  if (item.icmsSt) return { kind: "simples", csosn: "500", origin: item.origin, creditRate: 0, creditValue: 0 };

  const givesCredit =
    context.simplesCreditRate > 0 && context.model === "nfe" && context.recipientIeStatus === "contributor";

  if (!givesCredit) return { kind: "simples", csosn: "102", origin: item.origin, creditRate: 0, creditValue: 0 };

  return {
    kind: "simples",
    csosn: "101",
    origin: item.origin,
    creditRate: context.simplesCreditRate,
    creditValue: roundMoney((item.taxableAmount * context.simplesCreditRate) / 100),
  };
}

function normalIcms(context: TaxContext, item: TaxItemInput): IcmsResult {
  if (item.icmsSt) return { kind: "normal", cst: "60", origin: item.origin, base: 0, rate: 0, value: 0 };

  const rate = isInterstate(context)
    ? getInterstateRate(context.issuerState, context.recipientState as string, item.origin)
    : context.icmsRate;
  const base = roundMoney(item.taxableAmount);

  return { kind: "normal", cst: "00", origin: item.origin, base, rate, value: roundMoney((base * rate) / 100) };
}

/** PIS e COFINS: no Simples/MEI vão dentro do DAS (CST 49, sem valor); no regime normal, CST 01. */
export function getContributions(context: TaxContext, taxableAmount: number): Pick<ItemTaxes, "pis" | "cofins"> {
  if (context.regime !== "presumido" && context.regime !== "real") {
    const none: ContributionResult = { cst: "49", base: 0, rate: 0, value: 0 };
    return { pis: none, cofins: { ...none } };
  }

  const defaults = DEFAULT_CONTRIBUTION_RATES[context.regime];
  const base = roundMoney(taxableAmount);
  const build = (rate: number): ContributionResult => ({ cst: "01", base, rate, value: roundMoney((base * rate) / 100) });

  return { pis: build(context.pisRate ?? defaults.pis), cofins: build(context.cofinsRate ?? defaults.cofins) };
}

/** Impostos de um item da nota de venda. */
export function calculateItemTaxes(context: TaxContext, item: TaxItemInput): ItemTaxes {
  return {
    cfop: getSaleCfop(isInterstate(context), item.icmsSt),
    icms: usesNormalIcms(context.regime) ? normalIcms(context, item) : simplesIcms(context, item),
    ...getContributions(context, item.taxableAmount),
  };
}

/**
 * Divide um valor (desconto, frete) entre os itens, proporcional ao valor de cada um,
 * sem sobrar nem faltar centavo: a diferença do arredondamento fica no último item.
 */
export function distributeAmount(amount: number, weights: number[]): number[] {
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
  if (amount === 0 || totalWeight === 0) return weights.map(() => 0);

  const shares = weights.map((weight) => roundMoney((amount * weight) / totalWeight));
  const difference = roundMoney(amount - shares.reduce((sum, share) => sum + share, 0));
  shares[shares.length - 1] = roundMoney(shares[shares.length - 1] + difference);

  return shares;
}
