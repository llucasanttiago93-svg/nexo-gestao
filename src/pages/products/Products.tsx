import { ClipboardCheck, Plus, Tags } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { PageTitle } from "@/components/ui/PageTitle";
import { Pagination } from "@/components/ui/Pagination";

import { ProductFilters } from "@/features/products/components/ProductFilters";
import { ProductMobileList } from "@/features/products/components/ProductMobileList";
import {
  ProductsLoadError,
  ProductsLoading,
} from "@/features/products/components/ProductsLoadState";
import { ProductsSearchInput } from "@/features/products/components/ProductsSearchInput";
import { ProductTable } from "@/features/products/components/ProductTable";
import {
  PRODUCTS_PAGE_SIZE,
  useProductsList,
} from "@/features/products/hooks/useProductsList";
import { Can } from "@/features/permissions/components/Can";
import { usePermissions } from "@/features/permissions/hooks/usePermissions";

export function Products() {
  const navigate = useNavigate();
  const list = useProductsList();
  const { data, isLoading, isError, error, isFetching, refetch } = list.query;

  const products = data?.products ?? [];
  const { can } = usePermissions();
  const openProduct = (productId: string) => {
    if (can("products.edit")) {
      navigate(`/products/${productId}/edit`);
    }
  };

  if (isLoading) {
    return <ProductsLoading />;
  }

  if (isError) {
    return <ProductsLoadError error={error} onRetry={() => void refetch()} />;
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageTitle
          title="Produtos"
          description="O que você vende: preço, estoque e dados para a nota fiscal."
        />

        <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={() => navigate("/products/categories")}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--color-border)] bg-white px-4 py-3 text-sm font-medium text-[var(--color-text-primary)] transition hover:bg-slate-50 sm:w-auto sm:py-2.5"
        >
          <Tags size={18} />
          Categorias
        </button>
        <Can permission="inventory.edit">
          <button
            type="button"
            onClick={() => navigate("/products/stock-count")}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--color-border)] bg-white px-4 py-3 text-sm font-medium text-[var(--color-text-primary)] transition hover:bg-slate-50 sm:w-auto sm:py-2.5"
          >
            <ClipboardCheck size={18} />
            Contar estoque
          </button>
        </Can>
        <Can permission="products.create">
          <button
            type="button"
            onClick={() => navigate("/products/new")}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[var(--color-primary-hover)] sm:w-auto sm:py-2.5"
          >
            <Plus size={18} />
            Novo produto
          </button>
        </Can>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-[var(--color-border)] p-3 sm:p-4">
          <ProductsSearchInput
            value={list.filters.search}
            onChange={list.setSearch}
          />

          <ProductFilters
            categoryId={list.filters.categoryId}
            status={list.filters.status}
            onCategoryChange={list.setCategoryId}
            onStatusChange={list.setStatus}
            onClear={list.clearFilters}
          />

          {isFetching && (
            <p className="text-xs text-[var(--color-text-muted)]">
              Atualizando resultados...
            </p>
          )}
        </div>

        <ProductMobileList products={products} onProductClick={openProduct} />
        <ProductTable products={products} onProductClick={openProduct} />

        <Pagination
          itemLabel="produtos"
          page={list.page}
          totalPages={data?.totalPages ?? 1}
          totalItems={data?.total ?? 0}
          pageSize={PRODUCTS_PAGE_SIZE}
          isFetching={isFetching}
          onPageChange={list.setPage}
        />
      </section>
    </div>
  );
}
