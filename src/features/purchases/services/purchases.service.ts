import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { getPurchaseError } from "@/features/purchases/purchases.rules";
import {
  callCreatePurchase,
  countSupplierPurchases,
  findPurchaseById,
  findPurchasesPage,
} from "@/features/purchases/repositories/purchases.repository";
import { buildPagination, resolvePageWindow } from "@/utils/pagination";

import type {
  CreatePurchaseInput,
  CreatePurchaseResult,
  GetPurchasesParams,
  PurchaseDetails,
  PurchasesResult,
} from "@/features/purchases/purchases.types";

export async function getPurchases(params: GetPurchasesParams = {}): Promise<PurchasesResult> {
  const organizationId = await getCurrentOrganizationId();
  const window = resolvePageWindow(params.page, params.pageSize);
  const search = params.search?.trim() ?? "";
  const number = /^\d+$/.test(search) ? Number(search) : undefined;
  const period = number === undefined ? params.period : null;
  const { purchases, total } = await findPurchasesPage(organizationId, window, {
    supplierId: params.supplierId,
    dateFrom: period?.from,
    dateTo: period?.to,
    number,
    supplierName: number === undefined && search ? search : undefined,
  });

  return { purchases, ...buildPagination(total, window) };
}

export async function getPurchase(purchaseId: string): Promise<PurchaseDetails> {
  return findPurchaseById(await getCurrentOrganizationId(), purchaseId);
}

/** Valida e registra: estoque, custo e conta a pagar são atualizados no banco. */
export async function registerPurchase(input: CreatePurchaseInput): Promise<CreatePurchaseResult> {
  const error = getPurchaseError(input);

  if (error) throw new Error(error);

  return callCreatePurchase(input);
}

export async function getSupplierPurchaseCount(supplierId: string): Promise<number> {
  return countSupplierPurchases(await getCurrentOrganizationId(), supplierId);
}
