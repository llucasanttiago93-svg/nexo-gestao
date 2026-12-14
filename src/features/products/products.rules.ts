import { PRODUCT_UNIT_VALUES, type ProductUnit } from "@/features/products/products.constants";

import type { ProductFormData } from "@/features/products/products.schema";
import type { Product } from "@/features/products/products.types";

/** Mantém só os números (tira pontos, traços e espaços). */
export function onlyDigits(text: string): string {
  return text.replace(/\D/g, "");
}

const GTIN_LENGTHS = new Set([8, 12, 13, 14]);

/**
 * Confere um código de barras GTIN/EAN (8, 12, 13 ou 14 números) pelo
 * dígito verificador: o último número é calculado a partir dos outros.
 */
export function isValidGtin(code: string): boolean {
  if (!/^\d+$/.test(code) || !GTIN_LENGTHS.has(code.length)) return false;

  const digits = code.split("").map(Number);
  const checkDigit = digits.pop() as number;
  const sum = digits
    .reverse()
    .reduce((total, digit, index) => total + digit * (index % 2 === 0 ? 3 : 1), 0);

  return (10 - (sum % 10)) % 10 === checkDigit;
}

/** NCM tem exatamente 8 números. */
export function isValidNcm(code: string): boolean {
  return /^\d{8}$/.test(code);
}

/** CEST tem exatamente 7 números. */
export function isValidCest(code: string): boolean {
  return /^\d{7}$/.test(code);
}

/** NCM no formato da tabela oficial: 0000.00.00. */
export function formatNcm(code: string): string {
  return isValidNcm(code) ? `${code.slice(0, 4)}.${code.slice(4, 6)}.${code.slice(6)}` : code;
}

/** Texto opcional do formulário → só números, ou `null` se ficou vazio. */
export function toOptionalDigits(text: string | undefined | null): string | null {
  const digits = onlyDigits(text ?? "");
  return digits === "" ? null : digits;
}

function toProductUnit(unit: string): ProductUnit {
  return (PRODUCT_UNIT_VALUES as readonly string[]).includes(unit) ? (unit as ProductUnit) : "UN";
}

/** Valores do formulário de edição a partir do produto salvo. */
export function toProductFormValues(product: Product): ProductFormData {
  return {
    name: product.name,
    sku: product.sku,
    categoryId: product.categoryId ?? "",
    price: product.price,
    costPrice: product.costPrice,
    stock: product.stock,
    minStock: product.minStock,
    status: product.status,
    barcode: product.barcode ?? "",
    ncm: product.ncm ? formatNcm(product.ncm) : "",
    cest: product.cest ?? "",
    unit: toProductUnit(product.unit),
    origin: product.origin,
    icmsSt: product.icmsSt,
    brand: product.brand,
    weightKg: product.weightKg,
    widthCm: product.widthCm,
    heightCm: product.heightCm,
    lengthCm: product.lengthCm,
  };
}

const SKU_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/**
 * Código interno criado pelo sistema quando a pessoa deixa o SKU em branco (como no Bling, ele é opcional).
 * Ex.: "Shampoo Hidratante" → "SHA-7K2Q". `random` recebe números entre 0 e 1 (para testar).
 */
export function generateSku(name: string, random: () => number = Math.random): string {
  const prefix =
    name
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-zA-Z0-9]/g, "")
      .toUpperCase()
      .slice(0, 3) || "PRD";
  const suffix = Array.from({ length: 4 }, () => SKU_ALPHABET[Math.floor(random() * SKU_ALPHABET.length)]).join("");
  return `${prefix}-${suffix}`;
}

/** Lucro por unidade e margem (% do preço de venda). Null sem custo informado. */
export function calculateMargin(price: number, cost: number): { profit: number; marginPercent: number } | null {
  if (!(cost > 0) || !(price > 0)) return null;
  const profit = Math.round((price - cost) * 100) / 100;
  return { profit, marginPercent: Math.round((profit / price) * 1000) / 10 };
}

/** Cópia do produto para cadastrar um parecido: sem código, sem código de barras e com estoque zero. */
export function toDuplicateValues(product: Product): ProductFormData {
  return { ...toProductFormValues(product), name: `${product.name} (cópia)`, sku: "", barcode: "", stock: 0 };
}

export type PriceRounding = "cents" | "ninety" | "whole";

/** Novo preço no reajuste em lote (mesma conta da função adjust_product_prices do banco). */
export function adjustPrice(price: number, percent: number, rounding: PriceRounding): number {
  const raw = price * (1 + percent / 100);
  const rounded = rounding === "ninety" ? Math.floor(raw) + 0.9 : rounding === "whole" ? Math.round(raw) : Math.round(raw * 100) / 100;
  return Math.max(Math.round(rounded * 100) / 100, 0.01);
}

/** Motivo para não reajustar, ou null. */
export function getPriceAdjustError(percent: number): string | null {
  if (!Number.isFinite(percent) || percent === 0) return "Informe quanto mudar, em % (ex.: 10 para aumentar, -5 para baixar).";
  if (percent <= -90 || percent > 500) return "Use um reajuste entre -90% e 500%.";
  return null;
}
