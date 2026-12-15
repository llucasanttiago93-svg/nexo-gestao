import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";

import type { BoxDraft } from "@/features/shipping/shipping.inputs";
import type { ShippingBox } from "@/features/shipping/shipping.types";

type Numeric = number | string;

interface ShippingBoxRow {
  id: string;
  name: string;
  length_cm: Numeric;
  width_cm: Numeric;
  height_cm: Numeric;
  weight_kg: Numeric;
}

const mapBox = (row: ShippingBoxRow): ShippingBox => ({
  id: row.id,
  name: row.name,
  lengthCm: Number(row.length_cm),
  widthCm: Number(row.width_cm),
  heightCm: Number(row.height_cm),
  weightKg: Number(row.weight_kg),
});

const toRow = (organizationId: string, box: BoxDraft) => ({
  organization_id: organizationId,
  name: box.name.trim(),
  length_cm: box.lengthCm,
  width_cm: box.widthCm,
  height_cm: box.heightCm,
  weight_kg: box.weightKg,
  updated_at: new Date().toISOString(),
});

export async function findShippingBoxes(organizationId: string): Promise<ShippingBox[]> {
  const { data, error } = await supabase
    .from("shipping_boxes")
    .select("id, name, length_cm, width_cm, height_cm, weight_kg")
    .eq("organization_id", organizationId)
    .order("created_at");
  throwIfError(error, "Não foi possível carregar as caixas de envio");
  return ((data ?? []) as ShippingBoxRow[]).map(mapBox);
}

export async function updateShippingBoxes(organizationId: string, boxes: (BoxDraft & { id: string })[]): Promise<void> {
  if (boxes.length === 0) return;
  const rows = boxes.map((box) => ({ id: box.id, ...toRow(organizationId, box) }));
  const { error } = await supabase.from("shipping_boxes").upsert(rows, { onConflict: "id" });
  throwIfError(error, "Não foi possível salvar as caixas");
}

export async function insertShippingBoxes(organizationId: string, boxes: BoxDraft[]): Promise<void> {
  if (boxes.length === 0) return;
  const { error } = await supabase.from("shipping_boxes").insert(boxes.map((box) => toRow(organizationId, box)));
  throwIfError(error, "Não foi possível cadastrar as caixas");
}

export async function deleteShippingBoxes(organizationId: string, ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const { error } = await supabase.from("shipping_boxes").delete().eq("organization_id", organizationId).in("id", ids);
  throwIfError(error, "Não foi possível remover as caixas");
}
