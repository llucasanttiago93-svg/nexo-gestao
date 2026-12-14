import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

import { PageTitle } from "@/components/ui/PageTitle";
import { CategoriesManager } from "@/features/categories/components/CategoriesManager";

export function ProductCategories() {
  return (
    <div className="space-y-5 sm:space-y-6">
      <Link to="/products" className="inline-flex items-center gap-1 text-sm text-[var(--color-text-secondary)]">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Produtos
      </Link>

      <PageTitle
        title="Categorias de produtos"
        description="Agrupe os produtos (ex.: Cabelo › Shampoos) para achar mais rápido e ver nos relatórios o que vende mais."
      />

      <CategoriesManager />
    </div>
  );
}
