import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { InlineAlert } from "@/components/ui/InlineAlert";
import { PageTitle } from "@/components/ui/PageTitle";

import { DeleteProductModal } from "@/features/products/components/DeleteProductModal";
import { ProductDangerZone } from "@/features/products/components/ProductDangerZone";
import { ProductForm } from "@/features/products/components/product-form/ProductForm";
import { ProductKitSection } from "@/features/products/components/kit/ProductKitSection";
import { ProductStockSection } from "@/features/inventory/components/ProductStockSection";
import { ProductVariationsSection } from "@/features/products/components/variations/ProductVariationsSection";
import { VariationParentNotice } from "@/features/products/components/variations/VariationParentNotice";
import { ProductNotFound } from "@/features/products/components/ProductNotFound";
import { useUpdateProductMutation } from "@/features/products/hooks/products.mutations";
import { useProductQuery } from "@/features/products/hooks/products.queries";
import { toDuplicateValues, toProductFormValues } from "@/features/products/products.rules";
import { getErrorMessage } from "@/utils/errors";

import type { ProductFormData } from "@/features/products/products.schema";
import type { Product } from "@/features/products/products.types";
import { Can } from "@/features/permissions/components/Can";

function getStockLabel(product: Product): string {
  if (product.hasVariations) return "Estoque (soma das variações)";
  if (product.isKit) return "Estoque (quantos kits dá para montar)";
  return "Estoque (mude em Ajustar estoque)";
}

export function ProductEdit() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { data: product, isLoading, error } = useProductQuery(id);
  const updateProductMutation = useUpdateProductMutation();
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const defaultValues = useMemo<ProductFormData | undefined>(
    () => (product ? toProductFormValues(product) : undefined),
    [product],
  );

  const goBack = () => navigate("/products");

  function handleSubmit(data: ProductFormData) {
    if (!id) return;

    updateProductMutation.mutate(
      { productId: id, product: data },
      { onSuccess: goBack },
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <p className="text-sm text-[var(--color-text-secondary)]">
          Carregando produto...
        </p>
      </div>
    );
  }

  if (!product) {
    const message = id
      ? getErrorMessage(error, "Não foi possível carregar o produto.")
      : "Produto não encontrado.";

    return <ProductNotFound errorMessage={message} onBack={goBack} />;
  }

  return (
    <>
      <div className="space-y-5 sm:space-y-6">
        <section className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <PageTitle
            title="Editar produto"
            description={product.name}
          />
          {!product.parentId && !product.hasVariations && (
            <Can permission="products.create">
              <button
                type="button"
                onClick={() => navigate("/products/new", { state: { copy: toDuplicateValues(product) } })}
                className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg border border-[var(--color-border)] bg-white px-4 text-sm font-medium hover:bg-slate-50"
              >
                Duplicar produto
              </button>
            </Can>
          )}
        </section>

        {product.parentId && <VariationParentNotice parentId={product.parentId} />}

        {updateProductMutation.isError && (
          <InlineAlert
            message={getErrorMessage(
              updateProductMutation.error,
              "Não foi possível atualizar o produto.",
            )}
          />
        )}

        <ProductForm
          defaultValues={defaultValues}
          submitLabel="Salvar alterações"
          requireChanges
          onSubmit={handleSubmit}
          onCancel={goBack}
          isSubmitting={updateProductMutation.isPending}
          lockStock
          stockLabel={getStockLabel(product)}
        />

        {!product.hasVariations && !product.isKit && <ProductStockSection productId={product.id} stock={product.stock} />}

        {!product.parentId && !product.hasVariations && (
          <Can permission="products.edit">
            <ProductKitSection productId={product.id} />
          </Can>
        )}

        {!product.parentId && !product.isKit && <ProductVariationsSection product={product} />}

        <Can permission="products.delete">
          <ProductDangerZone onDelete={() => setDeleteModalOpen(true)} />
        </Can>
      </div>

      <DeleteProductModal
        open={deleteModalOpen}
        productId={product.id}
        productName={product.name}
        onClose={() => setDeleteModalOpen(false)}
        onDeleted={goBack}
      />
    </>
  );
}
