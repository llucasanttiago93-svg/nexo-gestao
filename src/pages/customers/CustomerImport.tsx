import { PageTitle } from "@/components/ui/PageTitle";
import { CustomerImport as CustomerImportFlow } from "@/features/customers/components/import/CustomerImport";

export function CustomerImport() {
  return (
    <div className="space-y-5">
      <PageTitle title="Importar clientes" description="Traga clientes de uma planilha (como a de contatos do Bling)." />
      <CustomerImportFlow />
    </div>
  );
}
