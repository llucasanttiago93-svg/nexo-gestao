import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { getMemberNames } from "@/features/users/services/users.service";
import { getAdjustmentError } from "@/features/inventory/inventory.rules";
import {
  callAdjustProductStock,
  findStockMovementsPage,
} from "@/features/inventory/repositories/stock-movements.repository";
import { buildPagination, resolvePageWindow } from "@/utils/pagination";

import type { StockAdjustmentInput, StockMovementsResult } from "@/features/inventory/inventory.types";

export async function getStockMovements(
  productId: string,
  page: number,
  pageSize: number,
): Promise<StockMovementsResult> {
  const organizationId = await getCurrentOrganizationId();
  const window = resolvePageWindow(page, pageSize);
  const { movements, total } = await findStockMovementsPage(organizationId, productId, window);

  const userIds = [...new Set(movements.map((m) => m.userId).filter((id): id is string => Boolean(id)))];
  const names = userIds.length > 0 ? await getMemberNames(userIds) : new Map<string, string>();

  return {
    movements: movements.map((m) => ({ ...m, userName: m.userId ? names.get(m.userId) ?? null : null })),
    ...buildPagination(total, window),
  };
}

export async function adjustStock(input: StockAdjustmentInput): Promise<void> {
  const error = getAdjustmentError(input);

  if (error) throw new Error(error);

  await callAdjustProductStock(input.productId, input.newStock, input.notes);
}
