import { getCurrentUserId } from "@/features/auth/services/current-user.service";
import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { invokeShippingFunction } from "@/features/shipping/repositories/shipping-function.repository";
import { findShippingSettings } from "@/features/shipping/repositories/shipping-settings.repository";
import {
  cancelManualShipment,
  findActiveShipment,
  findOrderPackageItems,
  insertManualShipment,
} from "@/features/shipping/repositories/shipments.repository";
import { findShippingBoxes } from "@/features/shipping/repositories/shipping-boxes.repository";
import { contentWeight, packageForBox, pickBox } from "@/features/shipping/shipping.boxes.rules";
import { getManualShipmentProblem, normalizeTrackingCode, suggestPackage } from "@/features/shipping/shipping.rules";

import type { ManualShipmentInput } from "@/features/shipping/shipping.inputs";
import type { PackageSuggestion, Shipment } from "@/features/shipping/shipping.types";

export async function getOrderShipment(orderId: string): Promise<Shipment | null> {
  return findActiveShipment(await getCurrentOrganizationId(), orderId);
}

/**
 * Caixa sugerida para o pedido: a menor caixa cadastrada onde os produtos cabem
 * (peso dos produtos + caixa vazia); sem caixa que sirva, pelas medidas dos produtos ou a caixa padrão.
 */
export async function getSuggestedPackage(orderId: string): Promise<PackageSuggestion> {
  const organizationId = await getCurrentOrganizationId();
  const [items, settings, boxes] = await Promise.all([
    findOrderPackageItems(orderId),
    findShippingSettings(organizationId),
    findShippingBoxes(organizationId),
  ]);
  const contentWeightKg = contentWeight(items, settings.defaultPackage.weightKg);
  const box = pickBox(items, boxes);
  return {
    size: box ? packageForBox(box, contentWeightKg) : suggestPackage(items, settings.defaultPackage),
    boxId: box?.id ?? null,
    boxes,
    contentWeightKg,
  };
}

/** Guarda o rastreio digitado (Jadlog, Loggi, Correios no balcão, motoboy...). */
export async function saveManualShipment(input: ManualShipmentInput): Promise<void> {
  const problem = getManualShipmentProblem(input);
  if (problem) throw new Error(problem);

  const organizationId = await getCurrentOrganizationId();
  if (await findActiveShipment(organizationId, input.orderId)) {
    throw new Error("Este pedido já tem um envio. Remova o envio atual antes de informar outro.");
  }

  const code = normalizeTrackingCode(input.trackingCode);
  await insertManualShipment({
    organizationId,
    orderId: input.orderId,
    userId: await getCurrentUserId(),
    carrier: input.carrier,
    serviceName: input.serviceName.trim() || null,
    trackingCode: code || null,
    freightCost: input.freightCost,
  });
}

/** Rastreio digitado: só sai do pedido. Etiqueta dos Correios: é cancelada lá também. */
export async function cancelShipment(shipment: Shipment): Promise<void> {
  if (shipment.source === "manual") {
    await cancelManualShipment(await getCurrentOrganizationId(), shipment.id);
    return;
  }
  await invokeShippingFunction("cancel-label", { shipmentId: shipment.id });
}

export async function refreshTracking(shipmentId: string): Promise<void> {
  await invokeShippingFunction("track", { shipmentId });
}
