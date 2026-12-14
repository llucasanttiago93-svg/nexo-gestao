import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { getProducts } from "@/features/products/services/products.service";
import { getMemberNames } from "@/features/users/services/users.service";
import { getManualMovementError } from "@/features/inventory/inventory.rules";
import {
  callRegisterStockMovement,
  findOrganizationMovementsPage,
  findStockSummary,
  type MovementHistoryFilters,
} from "@/features/inventory/repositories/stock-overview.repository";
import { getPeriodRange } from "@/utils/date-range";
import { buildPagination, resolvePageWindow } from "@/utils/pagination";

import type {
  ManualMovementInput,
  StockHistoryFilters,
  StockHistoryResult,
  StockMovementWithProduct,
  StockSummary,
} from "@/features/inventory/inventory.types";

const SEARCH_LIMIT = 50;

export function getStockSummary(): Promise<StockSummary | null> {
  return findStockSummary();
}

/** Produtos (e variações) que batem com a busca; `undefined` = sem busca. */
async function findProductIds(search: string): Promise<string[] | undefined> {
  const term = search.trim();
  if (!term) return undefined;

  const { products } = await getProducts({ search: term, includeVariations: true, pageSize: SEARCH_LIMIT });
  return products.map((product) => product.id);
}

async function withUserNames(movements: StockMovementWithProduct[]): Promise<StockMovementWithProduct[]> {
  const ids = [...new Set(movements.map((m) => m.userId).filter((id): id is string => Boolean(id)))];
  if (ids.length === 0) return movements;

  const names = await getMemberNames(ids);
  return movements.map((m) => ({ ...m, userName: m.userId ? names.get(m.userId) ?? null : null }));
}

export async function getStockHistory(
  filters: StockHistoryFilters,
  page: number,
  pageSize: number,
): Promise<StockHistoryResult> {
  const organizationId = await getCurrentOrganizationId();
  const window = resolvePageWindow(page, pageSize);
  const productIds = await findProductIds(filters.search);

  if (productIds && productIds.length === 0) {
    return { movements: [], ...buildPagination(0, window) };
  }

  const range = getPeriodRange(filters.period);
  const query: MovementHistoryFilters = {
    type: filters.type || undefined,
    productIds,
    from: range?.start,
    to: range?.end,
  };
  const { movements, total } = await findOrganizationMovementsPage(organizationId, window, query);

  return { movements: await withUserNames(movements), ...buildPagination(total, window) };
}

export async function registerManualMovement(input: ManualMovementInput): Promise<number> {
  const error = getManualMovementError(input);
  if (error) throw new Error(error);

  return callRegisterStockMovement(input);
}
