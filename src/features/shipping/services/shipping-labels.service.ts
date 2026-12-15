import { invokeShippingFunction } from "@/features/shipping/repositories/shipping-function.repository";
import { getPackageProblem } from "@/features/shipping/shipping.rules";
import { base64ToBlob } from "@/utils/files";

import type { LabelInput } from "@/features/shipping/shipping.inputs";
import type { PackageSize, QuoteOption } from "@/features/shipping/shipping.types";

function checkPackage(size: PackageSize) {
  const problem = getPackageProblem(size);
  if (problem) throw new Error(problem);
}

/** Preço e prazo de cada serviço do contrato para o pedido. */
export async function quoteOrderShipping(orderId: string, size: PackageSize): Promise<QuoteOption[]> {
  checkPackage(size);
  return invokeShippingFunction<QuoteOption[]>("quote", { orderId, package: size });
}

/** Gera a etiqueta nos Correios (pré-postagem): o pedido ganha o código de rastreio. */
export async function createCorreiosLabel(input: LabelInput): Promise<void> {
  if (!input.serviceCode) throw new Error("Escolha o serviço dos Correios (PAC, SEDEX...).");
  checkPackage(input.package);
  await invokeShippingFunction("create-label", { orderId: input.orderId, serviceCode: input.serviceCode, package: input.package, price: input.price });
}

/** PDF da etiqueta dos Correios, pronto para imprimir. */
export async function getLabelPdf(shipmentId: string): Promise<Blob> {
  const file = await invokeShippingFunction<{ base64: string; contentType: string }>("label-file", { shipmentId });
  return base64ToBlob(file.base64, file.contentType);
}
