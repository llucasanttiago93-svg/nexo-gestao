import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import {
  deleteShippingBoxes,
  findShippingBoxes,
  insertShippingBoxes,
  updateShippingBoxes,
} from "@/features/shipping/repositories/shipping-boxes.repository";
import { getBoxProblem } from "@/features/shipping/shipping.boxes.rules";

import type { BoxDraft } from "@/features/shipping/shipping.inputs";
import type { ShippingBox } from "@/features/shipping/shipping.types";

export async function getShippingBoxes(): Promise<ShippingBox[]> {
  return findShippingBoxes(await getCurrentOrganizationId());
}

/**
 * Salva a lista como está na tela: muda as que existem, cria as novas e apaga as que saíram.
 * Devolve a lista salva (as novas já com id, para a tela não criar de novo no próximo "salvar").
 */
export async function saveShippingBoxes(drafts: BoxDraft[]): Promise<ShippingBox[]> {
  const problem = drafts.map(getBoxProblem).find(Boolean);
  if (problem) throw new Error(problem);

  const organizationId = await getCurrentOrganizationId();
  const current = await findShippingBoxes(organizationId);
  const kept = new Set(drafts.map((box) => box.id).filter(Boolean));

  await deleteShippingBoxes(organizationId, current.filter((box) => !kept.has(box.id)).map((box) => box.id));
  await updateShippingBoxes(organizationId, drafts.filter((box): box is BoxDraft & { id: string } => box.id !== null));
  await insertShippingBoxes(organizationId, drafts.filter((box) => box.id === null));
  return findShippingBoxes(organizationId);
}
