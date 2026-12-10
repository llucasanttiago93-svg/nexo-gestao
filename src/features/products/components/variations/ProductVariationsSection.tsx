import { useState } from "react";

import { Can } from "@/features/permissions/components/Can";
import { DeleteProductModal } from "@/features/products/components/DeleteProductModal";
import { VariationGenerator } from "@/features/products/components/variations/VariationGenerator";
import { VariationsList } from "@/features/products/components/variations/VariationsList";
import { useVariationsQuery } from "@/features/products/hooks/product-variations.hooks";

import type { Product } from "@/features/products/products.types";

/** Seção "Variações" na edição de um produto principal. */
export function ProductVariationsSection({ product }: { product: Product }) {
  const query = useVariationsQuery(product.id);
  const variations = query.data ?? [];
  const [toDelete, setToDelete] = useState<Product | null>(null);

  return (
    <section className="space-y-4 rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-sm sm:p-6">
      <div>
        <h2 className="text-base font-semibold text-[var(--color-text-primary)]">Variações</h2>
        <p className="mt-1 text-sm leading-6 text-[var(--color-text-secondary)]">
          Tamanho, cor e outras opções. Cada variação tem SKU, preço e estoque próprios; o estoque
          deste produto passa a ser a soma delas. Na venda, escolha a variação.
        </p>
      </div>

      {query.isError && <p className="text-sm text-red-600">Não foi possível carregar as variações.</p>}

      {variations.length > 0 && <VariationsList variations={variations} onDelete={setToDelete} />}

      <Can permission="products.create">
        <VariationGenerator parent={product} existing={variations} />
      </Can>

      <DeleteProductModal
        open={Boolean(toDelete)}
        productId={toDelete?.id ?? ""}
        productName={toDelete?.name ?? ""}
        onClose={() => setToDelete(null)}
        onDeleted={() => setToDelete(null)}
      />
    </section>
  );
}
