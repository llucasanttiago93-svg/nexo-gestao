import { useQuery } from "@tanstack/react-query";

import { suppliersQueryKeys } from "@/features/suppliers/hooks/suppliers.keys";
import {
  getSupplier,
  getSuppliers,
} from "@/features/suppliers/services/suppliers.service";

import type { GetSuppliersParams } from "@/features/suppliers/suppliers.types";

export function useSuppliersQuery(params: GetSuppliersParams = {}) {
  return useQuery({
    queryKey: suppliersQueryKeys.list(params),
    queryFn: () => getSuppliers(params),
    placeholderData: (previousData) => previousData,
  });
}

export function useSupplierQuery(id: string | undefined) {
  return useQuery({
    queryKey: suppliersQueryKeys.detail(id ?? ""),
    queryFn: () => getSupplier(id as string),
    enabled: Boolean(id),
  });
}
