import { PageTitle } from "@/components/ui/PageTitle";
import { CustomerImport as CustomerImportFlow } from "@/features/customers/components/import/CustomerImport";

export function CustomerImport() {
  return (
    <div className="space-y-5">
      <PageTitle title="Importar clientes" description="Traga seus clientes de uma planilha, inclusive a exportação de contatos do Bling." />
      <CustomerImportFlow />
    </div>
  );
}
