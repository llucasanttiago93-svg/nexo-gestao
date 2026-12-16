import { calculateItemTaxes, distributeAmount, roundMoney, type ItemTaxes, type TaxContext } from "@/features/fiscal/fiscal.tax.rules";

import type { FiscalItemInput } from "@/features/fiscal/fiscal.draft.types";

export interface CalculatedItem {
  input: FiscalItemInput;
  gross: number;
  discount: number;
  shipping: number;
  taxes: ItemTaxes;
}

/** Calcula valor, desconto (do item + do pedido rateado) e frete rateado, e os impostos de cada item. */
export function calculateItems(
  context: TaxContext,
  items: FiscalItemInput[],
  amounts: { discount: number; shipping: number },
): CalculatedItem[] {
  const grosses = items.map((item) => roundMoney(item.quantity * item.unitPrice));
  // Desconto dado no próprio item (PDV) + desconto do pedido rateado pelo valor líquido de cada item.
  const own = items.map((item) => roundMoney(item.discount ?? 0));
  const nets = grosses.map((gross, index) => roundMoney(gross - own[index]));
  const shared = distributeAmount(amounts.discount, nets);
  const discounts = shared.map((value, index) => roundMoney(value + own[index]));
  const shippings = distributeAmount(amounts.shipping, nets);

  return items.map((input, index) => {
    const taxableAmount = roundMoney(grosses[index] - discounts[index] + shippings[index]);

    return {
      input,
      gross: grosses[index],
      discount: discounts[index],
      shipping: shippings[index],
      taxes: calculateItemTaxes(context, { origin: input.origin, taxableAmount, icmsSt: input.icmsSt }),
    };
  });
}

function icmsGroup(taxes: ItemTaxes): Record<string, unknown> {
  const icms = taxes.icms;

  if (icms.kind === "simples") {
    if (icms.csosn === "101") {
      return { ICMSSN101: { orig: icms.origin, CSOSN: "101", pCredSN: icms.creditRate, vCredICMSSN: icms.creditValue } };
    }
    return { [`ICMSSN${icms.csosn}`]: { orig: icms.origin, CSOSN: icms.csosn } };
  }

  if (icms.cst === "60") return { ICMS60: { orig: icms.origin, CST: "60" } };

  return { ICMS00: { orig: icms.origin, CST: "00", modBC: 3, vBC: icms.base, pICMS: icms.rate, vICMS: icms.value } };
}

function contributionGroup(prefix: "PIS" | "COFINS", result: ItemTaxes["pis"]): Record<string, unknown> {
  const rateKey = `p${prefix}`;
  const valueKey = `v${prefix}`;
  const group = result.cst === "01" ? `${prefix}Aliq` : `${prefix}Outr`;

  return { [group]: { CST: result.cst, vBC: result.base, [rateKey]: result.rate, [valueKey]: result.value } };
}

/** Um item da nota (grupo `det`). */
export function buildDet(item: CalculatedItem, index: number): Record<string, unknown> {
  const { input, taxes } = item;
  const ean = input.barcode || "SEM GTIN";

  return {
    nItem: index + 1,
    prod: {
      cProd: input.sku || String(index + 1),
      cEAN: ean,
      xProd: input.name,
      NCM: input.ncm ?? "",
      ...(input.cest ? { CEST: input.cest } : {}),
      CFOP: taxes.cfop,
      uCom: input.unit,
      qCom: input.quantity,
      vUnCom: input.unitPrice,
      vProd: item.gross,
      cEANTrib: ean,
      uTrib: input.unit,
      qTrib: input.quantity,
      vUnTrib: input.unitPrice,
      ...(item.shipping > 0 ? { vFrete: item.shipping } : {}),
      ...(item.discount > 0 ? { vDesc: item.discount } : {}),
      indTot: 1,
    },
    imposto: {
      ICMS: icmsGroup(taxes),
      PIS: contributionGroup("PIS", taxes.pis),
      COFINS: contributionGroup("COFINS", taxes.cofins),
    },
  };
}

const sum = (values: number[]) => roundMoney(values.reduce((total, value) => total + value, 0));

/** Totais da nota (grupo `total.ICMSTot`). */
export function buildTotals(items: CalculatedItem[]): Record<string, number> {
  const icmsOf = (item: CalculatedItem) => (item.taxes.icms.kind === "normal" ? item.taxes.icms : null);
  const vProd = sum(items.map((item) => item.gross));
  const vDesc = sum(items.map((item) => item.discount));
  const vFrete = sum(items.map((item) => item.shipping));

  return {
    vBC: sum(items.map((item) => icmsOf(item)?.base ?? 0)),
    vICMS: sum(items.map((item) => icmsOf(item)?.value ?? 0)),
    vICMSDeson: 0,
    vFCP: 0,
    vBCST: 0,
    vST: 0,
    vFCPST: 0,
    vFCPSTRet: 0,
    vProd,
    vFrete,
    vSeg: 0,
    vDesc,
    vII: 0,
    vIPI: 0,
    vIPIDevol: 0,
    vPIS: sum(items.map((item) => item.taxes.pis.value)),
    vCOFINS: sum(items.map((item) => item.taxes.cofins.value)),
    vOutro: 0,
    vNF: roundMoney(vProd - vDesc + vFrete),
  };
}
