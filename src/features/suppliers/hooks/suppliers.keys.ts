import type { GetSuppliersParams } from "@/features/suppliers/suppliers.types";

export const suppliersQueryKeys = {
  all: ["suppliers"] as const,

  list: (filters?: GetSuppliersParams) =>
    [...suppliersQueryKeys.all, "list", filters ?? {}] as const,

  detail: (id: string) =>
    [...suppliersQueryKeys.all, "detail", id] as const,
};
