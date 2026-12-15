// Caixa do envio: lida do pedido e conferida com os limites dos Correios.

import type { PackageSize } from "./provider.types.ts";

const MAX_WEIGHT_KG = 30;
const MAX_SIDE_CM = 100;
const MAX_SUM_CM = 200;

const number = (value: unknown) => (typeof value === "number" ? value : Number(String(value ?? "").replace(",", ".")));

export function readPackage(value: unknown): PackageSize {
  const data = (value ?? {}) as Record<string, unknown>;
  return {
    weightKg: number(data.weightKg),
    widthCm: number(data.widthCm),
    heightCm: number(data.heightCm),
    lengthCm: number(data.lengthCm),
  };
}

/** O que está errado na caixa, ou null. */
export function getPackageProblem(size: PackageSize): string | null {
  const sides = [size.widthCm, size.heightCm, size.lengthCm];
  if (!Number.isFinite(size.weightKg) || size.weightKg <= 0) return "Informe o peso da caixa.";
  if (size.weightKg > MAX_WEIGHT_KG) return `O peso passa do limite dos Correios (${MAX_WEIGHT_KG} kg).`;
  if (sides.some((side) => !Number.isFinite(side) || side <= 0)) return "Informe a largura, a altura e o comprimento da caixa.";
  if (sides.some((side) => side > MAX_SIDE_CM)) return `Nenhum lado da caixa pode passar de ${MAX_SIDE_CM} cm.`;
  if (sides.reduce((sum, side) => sum + side, 0) > MAX_SUM_CM) return `A soma dos lados da caixa passa de ${MAX_SUM_CM} cm.`;
  return null;
}
