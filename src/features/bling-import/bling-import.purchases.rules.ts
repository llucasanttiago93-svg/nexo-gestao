import {
  onlyDigits,
  parseBlingDate,
  parseBlingNumber,
  toCents,
} from "@/features/bling-import/bling-import.csv.rules";

import type { BlingRecord, ImportPurchase } from "@/features/bling-import/bling-import.types";

const NUMBER_KEYS = ["n° do pedido", "no do pedido", "numero do pedido", "n do pedido"];

function getNumber(record: BlingRecord): string {
  const key = NUMBER_KEYS.find((name) => record[name]);
  return key ? record[key] : "";
}

function toPurchase(number: string, lines: BlingRecord[]): ImportPurchase {
  const first = lines[0];
  const items = lines.map((line) => {
    const quantity = Math.max(Math.round(parseBlingNumber(line["quantidade"])), 1);
    const unitCost = toCents(Math.max(parseBlingNumber(line["valor unitario"]), 0));
    return { name: line["descricao"] ?? "", sku: line["sku"] ?? "", quantity, unitCost, total: toCents(unitCost * quantity) };
  });
  const itemsTotal = items.reduce((sum, item) => sum + item.total, 0);
  const total = itemsTotal - parseBlingNumber(first["desconto"]) + parseBlingNumber(first["valor frete pedido"]);

  return {
    ref: `compra:${number}`,
    number: Number(onlyDigits(number)) || 0,
    date: parseBlingDate(first["data"]),
    supplierDocument: onlyDigits(first["cpf/cnpj do contato"]),
    supplierName: first["nome do contato"] ?? "",
    total: toCents(Math.max(total, 0)),
    notes: [`Compra nº ${number} no Bling.`, first["observacoes"]].filter(Boolean).join("\n"),
    items,
  };
}

/** Só as compras "Atendido" (recebidas); as em aberto não chegaram e não entram. */
export function buildPurchases(records: BlingRecord[]): { purchases: ImportPurchase[]; skipped: number } {
  const groups = new Map<string, BlingRecord[]>();
  let skipped = 0;
  for (const record of records) {
    const number = getNumber(record);
    if (!number || !(record["situacao"] ?? "").toLowerCase().startsWith("atendid")) {
      skipped += 1;
      continue;
    }
    groups.set(number, [...(groups.get(number) ?? []), record]);
  }

  const purchases = [...groups].map(([number, lines]) => toPurchase(number, lines)).filter((purchase) => purchase.date);
  return { purchases, skipped };
}
