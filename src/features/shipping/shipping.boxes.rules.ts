import type { BoxDraft } from "@/features/shipping/shipping.inputs";
import type { PackageItem, PackageSize, ShippingBox } from "@/features/shipping/shipping.types";

const MAX_SIDE_CM = 100;
const MAX_WEIGHT_KG = 30;

const round3 = (value: number) => Math.round(value * 1000) / 1000;
const volume = (sides: number[]) => sides.reduce((product, side) => product * side, 1);
const largestFirst = (sides: number[]) => [...sides].sort((a, b) => b - a);
const boxSides = (box: ShippingBox) => [box.lengthCm, box.widthCm, box.heightCm];
const itemSides = (item: PackageItem) => [item.lengthCm, item.widthCm, item.heightCm];

/** Todos os produtos têm medidas no cadastro (sem isso não dá para saber em que caixa cabem). */
export function hasItemSizes(items: PackageItem[]): boolean {
  return items.length > 0 && items.every((item) => itemSides(item).every((side) => side > 0));
}

/** Peso dos produtos; se algum não tem peso no cadastro, o peso padrão. */
export function contentWeight(items: PackageItem[], fallbackKg: number): number {
  const known = items.length > 0 && items.every((item) => item.weightKg > 0);
  return known ? round3(items.reduce((sum, item) => sum + item.quantity * item.weightKg, 0)) : fallbackKg;
}

/** Cada produto cabe na caixa (em qualquer posição) e o volume total não passa do da caixa. */
export function fitsInBox(items: PackageItem[], box: ShippingBox): boolean {
  const inside = largestFirst(boxSides(box));
  const eachFits = items.every((item) => largestFirst(itemSides(item)).every((side, index) => side <= inside[index]));
  const total = items.reduce((sum, item) => sum + item.quantity * volume(itemSides(item)), 0);
  return eachFits && total <= volume(inside);
}

/** A menor caixa onde os produtos cabem; null se os produtos não têm medidas ou não cabem em nenhuma. */
export function pickBox(items: PackageItem[], boxes: ShippingBox[]): ShippingBox | null {
  if (!hasItemSizes(items)) return null;
  const bySize = [...boxes].sort((a, b) => volume(boxSides(a)) - volume(boxSides(b)));
  return bySize.find((box) => fitsInBox(items, box)) ?? null;
}

/** Medidas da caixa e peso dos produtos + caixa vazia. */
export function packageForBox(box: ShippingBox, contentWeightKg: number): PackageSize {
  return { lengthCm: box.lengthCm, widthCm: box.widthCm, heightCm: box.heightCm, weightKg: round3(contentWeightKg + box.weightKg) };
}

/** O que está errado na caixa cadastrada, ou null. */
export function getBoxProblem(box: BoxDraft): string | null {
  const name = box.name.trim();
  if (!name) return "Dê um nome a cada caixa (ex.: Pequena, Média).";
  if (name.length > 60) return `O nome da caixa "${name.slice(0, 20)}..." está grande demais.`;
  const sides = [box.lengthCm, box.widthCm, box.heightCm];
  if (sides.some((side) => !Number.isFinite(side) || side <= 0)) return `Informe as três medidas da caixa "${name}".`;
  if (sides.some((side) => side > MAX_SIDE_CM)) return `Nenhum lado da caixa "${name}" pode passar de ${MAX_SIDE_CM} cm.`;
  if (!Number.isFinite(box.weightKg) || box.weightKg < 0 || box.weightKg > MAX_WEIGHT_KG) return `O peso da caixa "${name}" vazia fica entre 0 e ${MAX_WEIGHT_KG} kg.`;
  return null;
}

/** Algo mudou desde o último salvamento? Sem mudança, não há o que salvar. */
export function hasBoxChanges(saved: BoxDraft[], draft: BoxDraft[]): boolean {
  if (saved.length !== draft.length) return true;
  const fields: (keyof BoxDraft)[] = ["id", "name", "lengthCm", "widthCm", "heightCm", "weightKg"];
  return draft.some((box, index) => fields.some((field) => box[field] !== saved[index][field]));
}