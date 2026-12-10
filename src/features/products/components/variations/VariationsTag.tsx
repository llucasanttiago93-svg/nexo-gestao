import type { Product } from "@/features/products/products.types";

/** Etiqueta "com variações" / "variação" ao lado do nome na lista de produtos. */
export function VariationsTag({ product }: { product: Pick<Product, "hasVariations" | "parentId"> }) {
  if (!product.hasVariations && !product.parentId) return null;

  return (
    <span className="ml-2 inline-flex rounded-full bg-violet-50 px-2 py-0.5 align-middle text-[11px] font-medium text-violet-700">
      {product.hasVariations ? "com variações" : "variação"}
    </span>
  );
}
