import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";
import { mapShipment, SHIPMENT_SELECT, type ShipmentRow } from "@/features/shipping/repositories/shipment.mapper";

import type { PackageItem, Shipment, ShippingCarrier } from "@/features/shipping/shipping.types";

export async function findActiveShipment(organizationId: string, orderId: string): Promise<Shipment | null> {
  const { data, error } = await supabase
    .from("order_shipments")
    .select(SHIPMENT_SELECT)
    .eq("organization_id", organizationId)
    .eq("order_id", orderId)
    .eq("status", "active")
    .maybeSingle();
  throwIfError(error, "Não foi possível carregar o envio do pedido");
  return data ? mapShipment(data as ShipmentRow) : null;
}

export interface ManualShipmentRow {
  organizationId: string;
  orderId: string;
  userId: string;
  carrier: ShippingCarrier;
  serviceName: string | null;
  trackingCode: string | null;
  freightCost: number | null;
}

export async function insertManualShipment(row: ManualShipmentRow): Promise<void> {
  const { error } = await supabase.from("order_shipments").insert({
    organization_id: row.organizationId,
    order_id: row.orderId,
    user_id: row.userId,
    carrier: row.carrier,
    source: "manual",
    service_name: row.serviceName,
    tracking_code: row.trackingCode,
    freight_cost: row.freightCost,
  });
  throwIfError(error, "Não foi possível salvar o rastreio");
}

export async function cancelManualShipment(organizationId: string, shipmentId: string): Promise<void> {
  const now = new Date().toISOString();
  const { error } = await supabase
    .from("order_shipments")
    .update({ status: "cancelled", cancelled_at: now, updated_at: now })
    .eq("organization_id", organizationId)
    .eq("id", shipmentId)
    .eq("source", "manual");
  throwIfError(error, "Não foi possível remover o envio");
}

interface PackageItemRow {
  quantity: number;
  products: { weight_kg: number | string; width_cm: number | string; height_cm: number | string; length_cm: number | string } | null;
}

/** Peso e medidas dos produtos do pedido (item sem produto conta como zero). */
export async function findOrderPackageItems(orderId: string): Promise<PackageItem[]> {
  const { data, error } = await supabase
    .from("order_items")
    .select("quantity, products (weight_kg, width_cm, height_cm, length_cm)")
    .eq("order_id", orderId);
  throwIfError(error, "Não foi possível ler os produtos do pedido");
  return ((data ?? []) as unknown as PackageItemRow[]).map((row) => ({
    quantity: row.quantity,
    weightKg: Number(row.products?.weight_kg ?? 0),
    widthCm: Number(row.products?.width_cm ?? 0),
    heightCm: Number(row.products?.height_cm ?? 0),
    lengthCm: Number(row.products?.length_cm ?? 0),
  }));
}
