import { useMutation } from "@tanstack/react-query";

import { queryClient } from "@/lib/queryClient";

import { suppliersQueryKeys } from "@/features/suppliers/hooks/suppliers.keys";
import {
  createSupplier,
  deleteSupplier,
  updateSupplier,
} from "@/features/suppliers/services/suppliers.service";

import type { SupplierInput } from "@/features/suppliers/suppliers.types";

/** Atualiza a listagem e o detalhe do fornecedor. */
async function invalidateSupplierViews(supplierId?: string) {
  await queryClient.invalidateQueries({ queryKey: suppliersQueryKeys.all });

  if (supplierId) {
    await queryClient.invalidateQueries({
      queryKey: suppliersQueryKeys.detail(supplierId),
    });
  }

}

export function useCreateSupplierMutation() {
  return useMutation({
    mutationFn: (input: SupplierInput) => createSupplier(input),
    onSuccess: () => invalidateSupplierViews(),
  });
}

export function useUpdateSupplierMutation() {
  return useMutation({
    mutationFn: ({
      supplierId,
      input,
    }: {
      supplierId: string;
      input: SupplierInput;
    }) => updateSupplier(supplierId, input),

    onSuccess: (_, { supplierId }) => invalidateSupplierViews(supplierId),
  });
}

export function useDeleteSupplierMutation() {
  return useMutation({
    mutationFn: (supplierId: string) => deleteSupplier(supplierId),
    onSuccess: () => invalidateSupplierViews(),
  });
}
