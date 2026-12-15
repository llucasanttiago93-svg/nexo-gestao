import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { findProductSizes } from "@/features/shipping/repositories/product-sizes.repository";
import { findShippingBoxes } from "@/features/shipping/repositories/shipping-boxes.repository";
import { invokeShippingFunction } from "@/features/shipping/repositories/shipping-function.repository";
import { findShippingSettings } from "@/features/shipping/repositories/shipping-settings.repository";
import { contentWeight, packageForBox, pickBox } from "@/features/shipping/shipping.boxes.rules";
import { getCartQuoteProblem, toPackageItems, zipDigits, type CartLine } from "@/features/shipping/shipping.quote.rules";
import { getPackageProblem, suggestPackage } from "@/features/shipping/shipping.rules";

import type { CartQuote, QuoteOption } from "@/features/shipping/shipping.types";

/** Preço e prazo dos Correios até o CEP, com o pacote montado pelos produtos do carrinho. */
export async function quoteCartShipping(zipCode: string, lines: CartLine[]): Promise<CartQuote> {
  const problem = getCartQuoteProblem(zipCode, lines);
  if (problem) throw new Error(problem);

  const organizationId = await getCurrentOrganizationId();
  const [sizes, settings, boxes] = await Promise.all([
    findProductSizes(lines.map((line) => line.productId)),
    findShippingSettings(organizationId),
    findShippingBoxes(organizationId),
  ]);

  const items = toPackageItems(lines, sizes);
  const box = pickBox(items, boxes);
  const size = box ? packageForBox(box, contentWeight(items, settings.defaultPackage.weightKg)) : suggestPackage(items, settings.defaultPackage);
  const sizeProblem = getPackageProblem(size);
  if (sizeProblem) throw new Error(`${sizeProblem} Ajuste o peso e as medidas dos produtos.`);

  const options = await invokeShippingFunction<QuoteOption[]>("quote-zip", { zipCode: zipDigits(zipCode), package: size });
  return { size, boxName: box?.name ?? null, options };
}
