
import { PageTitle } from "@/components/ui/PageTitle";
import { CategoriesManager } from "@/features/categories/components/CategoriesManager";

export function ProductCategories() {
  return (
    <div className="space-y-5 sm:space-y-6">
      <PageTitle
        title="Categorias de produtos"
        description="Agrupe os produtos (ex.: Cabelo › Shampoos) para achar e comparar nos relatórios."
      />

      <CategoriesManager />
    </div>
  );
}
