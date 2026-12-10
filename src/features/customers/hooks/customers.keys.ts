import type { GetCustomersParams } from "@/features/customers/customers.types";

export const customersQueryKeys = {
  all: ["customers"] as const,

  list: (filters?: GetCustomersParams) =>
    [...customersQueryKeys.all, "list", filters ?? {}] as const,

  detail: (id: string) =>
    [...customersQueryKeys.all, "detail", id] as const,
};
