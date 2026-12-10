import { useQuery } from "@tanstack/react-query";

import { productsQueryKeys } from "@/features/products/hooks/products.keys";
import {
  getProduct,
  getProducts,
} from "@/features/products/services/products.service";

import type { GetProductsParams } from "@/features/products/products.types";

export function useProductsQuery(params: GetProductsParams = {}) {
  return useQuery({
    queryKey: productsQueryKeys.list(params),
    queryFn: () => getProducts(params),
    placeholderData: (previousData) => previousData,
  });
}

export function useProductQuery(id: string | undefined) {
  return useQuery({
    queryKey: productsQueryKeys.detail(id ?? ""),
    queryFn: () => getProduct(id as string),
    enabled: Boolean(id),
  });
}
