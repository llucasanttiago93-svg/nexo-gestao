import { useNavigate } from "react-router-dom";

import { InlineAlert } from "@/components/ui/InlineAlert";
import { PageTitle } from "@/components/ui/PageTitle";

import { ProductForm } from "@/features/products/components/product-form/ProductForm";
import { useCreateProductMutation } from "@/features/products/hooks/products.mutations";
import { getErrorMessage } from "@/utils/errors";

import type { ProductFormData } from "@/features/products/products.schema";

export function ProductCreate() {
  const navigate = useNavigate();
  const createProductMutation = useCreateProductMutation();

  const goBack = () => navigate("/products");

  function handleSubmit(data: ProductFormData) {
    createProductMutation.mutate(data, { onSuccess: goBack });
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <section>
        <PageTitle
          title="Novo produto"
          description="Cadastre um novo produto no catálogo."
        />
      </section>

      {createProductMutation.isError && (
        <InlineAlert
          message={getErrorMessage(
            createProductMutation.error,
            "Não foi possível criar o produto.",
          )}
        />
      )}

      <ProductForm
        onSubmit={handleSubmit}
        onCancel={goBack}
        isSubmitting={createProductMutation.isPending}
      />
    </div>
  );
}
