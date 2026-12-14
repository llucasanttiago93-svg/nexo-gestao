import { useState } from "react";

import { useProductsQuery } from "@/features/products/hooks/products.queries";
import { buildLabelsHtml, countLabels, labelCode, type LabelLayout } from "@/features/products/products.labels.format";
import { useDebounce } from "@/hooks/useDebounce";
import { printHtml } from "@/utils/print";

import type { Product } from "@/features/products/products.types";

export interface LabelSelection {
  product: Product;
  quantity: number;
}

/** Escolher produtos e quantidades de etiquetas e imprimir. */
export function useProductLabels() {
  const [search, setSearch] = useState("");
  const debounced = useDebounce(search, 300);
  const results = useProductsQuery({ search: debounced, pageSize: 8, includeVariations: true, status: "active" });
  const [selected, setSelected] = useState<LabelSelection[]>([]);
  const [layout, setLayout] = useState<LabelLayout>("a4");

  const add = (product: Product) => {
    setSelected((current) =>
      current.some((item) => item.product.id === product.id)
        ? current.map((item) => (item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item))
        : [...current, { product, quantity: Math.max(product.stock, 1) }],
    );
    setSearch("");
  };

  const items = selected.map(({ product, quantity }) => ({
    name: product.name, price: product.price, code: labelCode(product.barcode, product.sku), quantity,
  }));

  return {
    search, setSearch,
    // Produto com variações não é vendido direto: as etiquetas são das variações.
    results: debounced ? (results.data?.products ?? []).filter((product) => !product.hasVariations) : [],
    isSearching: results.isFetching,
    selected, add,
    setQuantity: (id: string, quantity: number) =>
      setSelected((current) => current.map((item) => (item.product.id === id ? { ...item, quantity } : item))),
    remove: (id: string) => setSelected((current) => current.filter((item) => item.product.id !== id)),
    clear: () => setSelected([]),
    layout, setLayout,
    total: countLabels(items),
    print: () => printHtml(buildLabelsHtml(items, layout)),
  };
}
