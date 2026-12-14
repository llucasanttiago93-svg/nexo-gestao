import { NO_SHIPPING_INFO, PRODUCT_UNIT_VALUES, type ProductUnit } from "@/features/products/products.constants";
import { isValidCest, isValidGtin, isValidNcm } from "@/features/products/products.rules";

import type { ProductFormData } from "@/features/products/products.schema";
import type { XmlItem } from "@/features/purchases/purchases.nfe-xml";
import type { PurchaseProduct } from "@/features/purchases/purchases.types";

/** Item da nota ligado (ou não) a um produto do cadastro. */
export interface XmlLine {
  item: XmlItem;
  /** Quantidade que entra no estoque (inteira). */
  quantity: number;
  product: PurchaseProduct | null;
  matchedBy: "barcode" | "code" | null;
}

/** Liga cada item da nota ao produto pelo código de barras; sem ele, pelo código do produto (SKU). */
export function matchXmlItems(items: XmlItem[], products: PurchaseProduct[]): XmlLine[] {
  return items.map((item) => {
    const byBarcode = item.barcode ? products.find((product) => product.barcode === item.barcode) : undefined;
    const byCode = byBarcode ? undefined : products.find((product) => product.sku.toLowerCase() === item.code.toLowerCase());
    const product = byBarcode ?? byCode ?? null;
    return {
      item,
      quantity: Math.max(Math.round(item.quantity), 1),
      product,
      matchedBy: byBarcode ? "barcode" : byCode ? "code" : null,
    };
  });
}

/** Preço de venda sugerido: custo + margem (%). */
export function salePriceFromCost(cost: number, markupPercent: number): number {
  return Math.max(Math.round(cost * (1 + markupPercent / 100) * 100) / 100, 0.01);
}

const valid = (value: string | null, check: (digits: string) => boolean) => (value && check(value) ? value : "");

/** Cadastro do produto novo a partir do item da nota (estoque 0: a própria compra dá a entrada). */
export function toNewProductData(item: XmlItem, markupPercent: number): ProductFormData {
  const unit = item.unit as ProductUnit;
  return {
    ...NO_SHIPPING_INFO,
    name: item.name,
    sku: item.code.trim().length >= 2 ? item.code.trim() : "",
    categoryId: "",
    price: salePriceFromCost(item.unitCost, markupPercent),
    costPrice: Math.round(item.unitCost * 100) / 100,
    stock: 0,
    minStock: 0,
    status: "active",
    barcode: valid(item.barcode, isValidGtin),
    ncm: valid(item.ncm, isValidNcm),
    cest: valid(item.cest, isValidCest),
    unit: PRODUCT_UNIT_VALUES.includes(unit) ? unit : "UN",
    origin: 0,
    icmsSt: false,
  };
}

/** Quantidade com fração (ex.: 2,5 kg) é arredondada: o estoque é contado em unidades inteiras. */
export function hasFractionalQuantity(lines: XmlLine[]): boolean {
  return lines.some((line) => line.quantity !== line.item.quantity);
}

/** Junta itens da nota que viraram o mesmo produto (soma a quantidade, custo médio ponderado). */
export function mergeDraftItems<T extends { productId: string; quantity: number; unitCost: number }>(items: T[]): T[] {
  const merged = new Map<string, T>();
  for (const item of items) {
    const current = merged.get(item.productId);
    if (!current) {
      merged.set(item.productId, { ...item });
      continue;
    }
    const quantity = current.quantity + item.quantity;
    const unitCost = Math.round(((current.unitCost * current.quantity + item.unitCost * item.quantity) / quantity) * 100) / 100;
    merged.set(item.productId, { ...current, quantity, unitCost });
  }
  return [...merged.values()];
}
