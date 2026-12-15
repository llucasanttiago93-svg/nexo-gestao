import { PageTitle } from "@/components/ui/PageTitle";
import { ProductImport as ProductImportFlow } from "@/features/products/components/import/ProductImport";

export function ProductImport() {
  return (
    <div className="space-y-5">
      <PageTitle title="Importar produtos" description="Cadastre ou atualize vários produtos por planilha (como a do Bling)." />
      <ProductImportFlow />
    </div>
  );
}
