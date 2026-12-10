import { useQuery } from "@tanstack/react-query";

import { customersQueryKeys } from "@/features/customers/hooks/customers.keys";
import {
  getCustomer,
  getCustomers,
} from "@/features/customers/services/customers.service";

import type { GetCustomersParams } from "@/features/customers/customers.types";

export function useCustomersQuery(params: GetCustomersParams = {}) {
  return useQuery({
    queryKey: customersQueryKeys.list(params),
    queryFn: () => getCustomers(params),
    placeholderData: (previousData) => previousData,
  });
}

export function useCustomerQuery(id: string | undefined) {
  return useQuery({
    queryKey: customersQueryKeys.detail(id ?? ""),
    queryFn: () => getCustomer(id as string),
    enabled: Boolean(id),
  });
}
