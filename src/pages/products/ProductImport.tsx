import { PageTitle } from "@/components/ui/PageTitle";
import { ProductImport as ProductImportFlow } from "@/features/products/components/import/ProductImport";

export function ProductImport() {
  return (
    <div className="space-y-5">
      <PageTitle title="Importar produtos" description="Cadastre ou atualize muitos produtos de uma vez a partir de uma planilha, inclusive a exportada do Bling." />
      <ProductImportFlow />
    </div>
  );
}
