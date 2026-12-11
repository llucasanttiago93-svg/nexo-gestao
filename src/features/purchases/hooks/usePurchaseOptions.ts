import { useMemo } from "react";

import { useProductsQuery } from "@/features/products/hooks/products.queries";
import { useSuppliersQuery } from "@/features/suppliers/hooks/suppliers.queries";

import type { PurchaseProduct } from "@/features/purchases/purchases.types";

const ALL = 1000;

/** Fornecedores e produtos ativos para montar a compra. */
export function usePurchaseOptions() {
  const suppliersQuery = useSuppliersQuery({ pageSize: ALL });
  const productsQuery = useProductsQuery({ status: "active", includeVariations: true, pageSize: ALL });

  const products = useMemo<PurchaseProduct[]>(
    () =>
      (productsQuery.data?.products ?? []).filter((product) => !product.hasVariations).map((product) => ({
        id: product.id,
        name: product.name,
        sku: product.sku,
        barcode: product.barcode,
        costPrice: product.costPrice,
        stock: product.stock,
      })),
    [productsQuery.data],
  );

  return {
    suppliers: suppliersQuery.data?.suppliers ?? [],
    products,
    isLoading: suppliersQuery.isLoading || productsQuery.isLoading,
    isError: suppliersQuery.isError || productsQuery.isError,
    error: suppliersQuery.error ?? productsQuery.error,
    refetch: () => Promise.all([suppliersQuery.refetch(), productsQuery.refetch()]),
  };
}
