import type { GetProductsParams } from "@/features/products/products.types";

export const productsQueryKeys = {
  all: ["products"] as const,

  list: (filters?: GetProductsParams) =>
    [...productsQueryKeys.all, "list", filters ?? {}] as const,

  detail: (id: string) =>
    [...productsQueryKeys.all, "detail", id] as const,

  variations: (parentId: string) =>
    [...productsQueryKeys.all, "variations", parentId] as const,
};
