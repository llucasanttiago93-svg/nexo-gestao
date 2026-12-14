import { Download, Upload } from "lucide-react";
import { Link } from "react-router-dom";

import { useCustomerSheets } from "@/features/customers/hooks/useCustomerSheets";
import { Can } from "@/features/permissions/components/Can";

const BUTTON = "inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-sm font-medium text-gray-800 transition hover:bg-gray-50 disabled:opacity-60";

/** Importar e exportar clientes por planilha. */
export function CustomerSheetActions() {
  const sheets = useCustomerSheets();
  return (
    <>
      <Can permission="customers.create">
        <Link to="/customers/import" className={BUTTON}><Upload className="h-4 w-4" />Importar planilha</Link>
      </Can>
      <button type="button" onClick={sheets.exportCustomers} disabled={sheets.isExporting} className={BUTTON}>
        <Download className="h-4 w-4" />{sheets.isExporting ? "Exportando..." : "Exportar planilha"}
      </button>
    </>
  );
}
