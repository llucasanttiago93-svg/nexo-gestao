import { useMutation } from "@tanstack/react-query";

import { queryClient } from "@/lib/queryClient";

import { customersQueryKeys } from "@/features/customers/hooks/customers.keys";
import {
  createCustomer,
  deleteCustomer,
  updateCustomer,
} from "@/features/customers/services/customers.service";

import type { CustomerInput } from "@/features/customers/customers.types";

/** Clientes aparecem na listagem e no dashboard. */
async function invalidateCustomerViews(customerId?: string) {
  await queryClient.invalidateQueries({ queryKey: customersQueryKeys.all });

  if (customerId) {
    await queryClient.invalidateQueries({
      queryKey: customersQueryKeys.detail(customerId),
    });
  }

  await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
}

export function useCreateCustomerMutation() {
  return useMutation({
    mutationFn: (input: CustomerInput) => createCustomer(input),
    onSuccess: () => invalidateCustomerViews(),
  });
}

export function useUpdateCustomerMutation() {
  return useMutation({
    mutationFn: ({
      customerId,
      input,
    }: {
      customerId: string;
      input: CustomerInput;
    }) => updateCustomer(customerId, input),

    onSuccess: (_, { customerId }) => invalidateCustomerViews(customerId),
  });
}

export function useDeleteCustomerMutation() {
  return useMutation({
    mutationFn: (customerId: string) => deleteCustomer(customerId),
    onSuccess: () => invalidateCustomerViews(),
  });
}
