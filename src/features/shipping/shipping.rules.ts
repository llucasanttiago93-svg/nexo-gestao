import type { OrderStatus } from "@/features/orders/orders.types";
import type { ManualShipmentInput, ShippingPreferencesInput } from "@/features/shipping/shipping.inputs";
import type { PackageItem, PackageSize, ShippingCarrier } from "@/features/shipping/shipping.types";

const MAX_WEIGHT_KG = 30;
const MAX_SIDE_CM = 100;
const MAX_SUM_CM = 200;

/** Código dos Correios: 2 letras, 9 números e "BR" (ex.: AB123456789BR). */
const CORREIOS_CODE = /^[A-Z]{2}\d{9}[A-Z]{2}$/;

/** Código de rastreio sem espaços e em maiúsculas. */
export function normalizeTrackingCode(code: string): string {
  return code.replace(/\s+/g, "").toUpperCase();
}

/** Link para acompanhar a entrega; só os Correios têm um endereço fixo para todo código. */
export function getTrackingUrl(carrier: ShippingCarrier, code: string | null): string | null {
  if (!code || carrier !== "correios") return null;
  return `https://rastreamento.correios.com.br/app/index.php?objetos=${encodeURIComponent(code)}`;
}

/** O que está errado no rastreio digitado, ou null. */
export function getManualShipmentProblem(input: ManualShipmentInput): string | null {
  const code = normalizeTrackingCode(input.trackingCode);
  if (input.carrier !== "own" && !code) return "Informe o código de rastreio.";
  if (input.carrier === "correios" && !CORREIOS_CODE.test(code)) {
    return "O código dos Correios tem 13 caracteres, como AB123456789BR.";
  }
  if (code.length > 50) return "O código de rastreio está grande demais.";
  if (input.freightCost !== null && (!Number.isFinite(input.freightCost) || input.freightCost < 0)) {
    return "O valor do frete não pode ser negativo.";
  }
  return null;
}

/** O que está errado na caixa (limites dos Correios), ou null. */
export function getPackageProblem(size: PackageSize): string | null {
  const sides = [size.widthCm, size.heightCm, size.lengthCm];
  if (!Number.isFinite(size.weightKg) || size.weightKg <= 0) return "Informe o peso da caixa.";
  if (size.weightKg > MAX_WEIGHT_KG) return `O peso passa do limite dos Correios (${MAX_WEIGHT_KG} kg).`;
  if (sides.some((side) => !Number.isFinite(side) || side <= 0)) return "Informe a largura, a altura e o comprimento da caixa.";
  if (sides.some((side) => side > MAX_SIDE_CM)) return `Nenhum lado da caixa pode passar de ${MAX_SIDE_CM} cm.`;
  if (sides.reduce((sum, side) => sum + side, 0) > MAX_SUM_CM) return `A soma dos lados da caixa passa de ${MAX_SUM_CM} cm.`;
  return null;
}

const round = (value: number, places: number) => Math.round(value * 10 ** places) / 10 ** places;

/**
 * Caixa sugerida pelos produtos do pedido: soma dos pesos e itens empilhados
 * (maior comprimento e largura, alturas somadas). O que faltar no cadastro vem da caixa padrão.
 */
export function suggestPackage(items: PackageItem[], fallback: PackageSize): PackageSize {
  const hasWeight = items.length > 0 && items.every((item) => item.weightKg > 0);
  const hasSize = items.length > 0 && items.every((item) => item.widthCm > 0 && item.heightCm > 0 && item.lengthCm > 0);
  const weight = items.reduce((sum, item) => sum + item.quantity * item.weightKg, 0);

  return {
    weightKg: hasWeight ? round(weight, 3) : fallback.weightKg,
    widthCm: hasSize ? Math.max(...items.map((item) => item.widthCm)) : fallback.widthCm,
    heightCm: hasSize ? round(items.reduce((sum, item) => sum + item.quantity * item.heightCm, 0), 1) : fallback.heightCm,
    lengthCm: hasSize ? Math.max(...items.map((item) => item.lengthCm)) : fallback.lengthCm,
  };
}

/** O que está errado nos serviços e na caixa padrão, ou null. */
export function getPreferencesProblem(input: ShippingPreferencesInput): string | null {
  if (input.services.length === 0) return "Cadastre pelo menos um serviço dos Correios (ex.: PAC).";
  if (input.services.some((service) => !/^\d{5}$/.test(service.code))) return "O código do serviço tem 5 números (ex.: 03298).";
  if (input.services.some((service) => !service.name.trim())) return "Dê um nome a cada serviço (ex.: PAC, SEDEX).";
  return getPackageProblem(input.defaultPackage);
}

/** O que vai junto com a etiqueta: a NF-e do pedido ou a declaração de conteúdo. */
export type LabelDocument =
  | { kind: "invoice"; number: number | null }
  /** needsInvoice: a empresa é obrigada a emitir nota (só o MEI vendendo para pessoa física fica dispensado). */
  | { kind: "declaration"; needsInvoice: boolean };

interface InvoiceLike {
  model: string;
  status: string;
  environment: string;
  accessKey: string | null;
  number: number | null;
}

/** Mesma escolha da Edge Function: NF-e autorizada, de produção, com chave; senão, declaração de conteúdo. */
export function chooseLabelDocument(documents: InvoiceLike[], taxRegime: string | null): LabelDocument {
  const invoice = documents.find(
    (document) => document.model === "nfe" && document.status === "authorized" && document.environment === "production" && Boolean(document.accessKey),
  );
  if (invoice) return { kind: "invoice", number: invoice.number };
  return { kind: "declaration", needsInvoice: taxRegime !== null && taxRegime !== "mei" };
}

/** Pedido que ainda não saiu: dá para marcar como enviado. */
export function canMarkShipped(status: OrderStatus): boolean {
  return status === "pending" || status === "confirmed" || status === "processing";
}
