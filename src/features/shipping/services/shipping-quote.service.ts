import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { findProductSizes } from "@/features/shipping/repositories/product-sizes.repository";
import { findShippingBoxes } from "@/features/shipping/repositories/shipping-boxes.repository";
import { invokeShippingFunction } from "@/features/shipping/repositories/shipping-function.repository";
import { findShippingSettings } from "@/features/shipping/repositories/shipping-settings.repository";
import { contentWeight, packageForBox, pickBox } from "@/features/shipping/shipping.boxes.rules";
import { getCartQuoteProblem, toPackageItems, zipDigits, type CartLine } from "@/features/shipping/shipping.quote.rules";
import { getPackageProblem, suggestPackage } from "@/features/shipping/shipping.rules";

import type { CartQuote, PackageItem, PackageSize, QuoteOption, ShippingBox, ShippingSettings } from "@/features/shipping/shipping.types";

/** Caixa escolhida na hora: null = o sistema escolhe; boxId = caixa cadastrada; size = medidas digitadas. */
export type PackageChoice = { boxId: string } | { size: PackageSize } | null;

interface PackageSources {
  items: PackageItem[];
  boxes: ShippingBox[];
  settings: ShippingSettings;
}

function resolvePackage(choice: PackageChoice, { items, boxes, settings }: PackageSources): { size: PackageSize; boxName: string | null } {
  if (choice && "size" in choice) return { size: choice.size, boxName: null };
  const weight = contentWeight(items, settings.defaultPackage.weightKg);
  const box = choice ? (boxes.find((item) => item.id === choice.boxId) ?? null) : pickBox(items, boxes);
  return box ? { size: packageForBox(box, weight), boxName: box.name } : { size: suggestPackage(items, settings.defaultPackage), boxName: null };
}

/** Preço e prazo dos Correios até o CEP, com o pacote montado pelos produtos do carrinho (ou a caixa escolhida). */
export async function quoteCartShipping(zipCode: string, lines: CartLine[], choice: PackageChoice = null): Promise<CartQuote> {
  const problem = getCartQuoteProblem(zipCode, lines);
  if (problem) throw new Error(problem);

  const organizationId = await getCurrentOrganizationId();
  const [sizes, settings, boxes] = await Promise.all([
    findProductSizes(lines.map((line) => line.productId)),
    findShippingSettings(organizationId),
    findShippingBoxes(organizationId),
  ]);

  const { size, boxName } = resolvePackage(choice, { items: toPackageItems(lines, sizes), boxes, settings });
  const sizeProblem = getPackageProblem(size);
  if (sizeProblem) throw new Error(`${sizeProblem} ${choice && "size" in choice ? "Confira o peso e as medidas da caixa." : "Ajuste o peso e as medidas dos produtos."}`);

  const options = await invokeShippingFunction<QuoteOption[]>("quote-zip", { zipCode: zipDigits(zipCode), package: size });
  return { size, boxName, options };
}
