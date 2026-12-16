import type { GetOrdersParams } from "@/features/orders/orders.types";

export const ordersQueryKeys = {
  all: ["orders"] as const,

  list: (filters?: GetOrdersParams) =>
    [...ordersQueryKeys.all, "list", filters ?? {}] as const,

  detail: (id: string) =>
    [...ordersQueryKeys.all, "detail", id] as const,

  details: (id: string) =>
    [...ordersQueryKeys.all, "details", id] as const,

  customerHistory: (customerId: string) =>
    [...ordersQueryKeys.all, "customer-history", customerId] as const,

  editableOpen: () =>
    [...ordersQueryKeys.all, "editable-open"] as const,

  createData: () =>
    [...ordersQueryKeys.all, "create-data"] as const,
};
