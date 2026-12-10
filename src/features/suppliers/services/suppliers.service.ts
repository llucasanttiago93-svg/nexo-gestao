import { getCurrentUserId } from "@/features/auth/services/current-user.service";
import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { toSupplierPayload } from "@/features/suppliers/repositories/supplier.mapper";
import {
  deleteSupplierById,
  findSupplierById,
  findSuppliersPage,
  insertSupplier,
  updateSupplierById,
} from "@/features/suppliers/repositories/suppliers.repository";
import {
  buildPagination,
  resolvePageWindow,
} from "@/utils/pagination";

import type {
  Supplier,
  SupplierInput,
  SuppliersResult,
  GetSuppliersParams,
} from "@/features/suppliers/suppliers.types";

export async function getSuppliers(
  params: GetSuppliersParams = {},
): Promise<SuppliersResult> {
  const organizationId = await getCurrentOrganizationId();
  const window = resolvePageWindow(params.page, params.pageSize);

  const { suppliers, total } = await findSuppliersPage(
    organizationId,
    window,
    params.search?.trim(),
  );

  return { suppliers, ...buildPagination(total, window) };
}

export async function getSupplier(supplierId: string): Promise<Supplier> {
  return findSupplierById(await getCurrentOrganizationId(), supplierId);
}

export async function createSupplier(
  input: SupplierInput,
): Promise<Supplier> {
  const userId = await getCurrentUserId();
  const organizationId = await getCurrentOrganizationId();

  return insertSupplier(
    { userId, organizationId },
    toSupplierPayload(input),
  );
}

export async function updateSupplier(
  supplierId: string,
  input: SupplierInput,
): Promise<Supplier> {
  return updateSupplierById(
    await getCurrentOrganizationId(),
    supplierId,
    toSupplierPayload(input),
  );
}

export async function deleteSupplier(supplierId: string): Promise<void> {
  await deleteSupplierById(await getCurrentOrganizationId(), supplierId);
}
