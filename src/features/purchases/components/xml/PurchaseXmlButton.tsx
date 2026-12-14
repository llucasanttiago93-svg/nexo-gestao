import { FileCode2 } from "lucide-react";

import { InlineAlert } from "@/components/ui/InlineAlert";
import { PurchaseXmlReview } from "@/features/purchases/components/xml/PurchaseXmlReview";
import { usePurchaseXmlImport } from "@/features/purchases/hooks/usePurchaseXmlImport";

import type { PurchaseForm } from "@/features/purchases/hooks/usePurchaseForm";
import type { PurchaseProduct } from "@/features/purchases/purchases.types";
import type { Supplier } from "@/features/suppliers/suppliers.types";

interface PurchaseXmlButtonProps {
  form: PurchaseForm;
  products: PurchaseProduct[];
  suppliers: Supplier[];
}

/** "Importar XML da nota": preenche fornecedor, itens, custos e parcelas a partir da NF-e. */
export function PurchaseXmlButton({ form, products, suppliers }: PurchaseXmlButtonProps) {
  const xml = usePurchaseXmlImport(form, { products, suppliers });

  return (
    <div className="space-y-2">
      <label className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-blue-200 bg-blue-50/50 px-4 py-3 text-sm hover:border-blue-400">
        <FileCode2 className="h-6 w-6 shrink-0 text-blue-600" aria-hidden="true" />
        <span>
          <span className="block font-semibold text-blue-900">Tem o XML da nota do fornecedor? Importe aqui</span>
          <span className="block text-xs text-blue-800">Fornecedor, produtos, quantidades, custo (com frete e impostos) e parcelas entram sozinhos.</span>
        </span>
        <input type="file" accept=".xml,text/xml,application/xml" className="sr-only"
          onChange={(event) => { const file = event.target.files?.[0]; if (file) xml.selectFile(file); event.target.value = ""; }} />
      </label>
      {xml.readError && <InlineAlert message={xml.readError} />}
      <PurchaseXmlReview xml={xml} />
    </div>
  );
}
