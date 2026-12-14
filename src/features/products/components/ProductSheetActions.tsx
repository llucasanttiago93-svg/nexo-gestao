import { Download, Percent, Upload } from "lucide-react";
import { Link } from "react-router-dom";

import { Can } from "@/features/permissions/components/Can";
import { PriceAdjustModal } from "@/features/products/components/price-adjust/PriceAdjustModal";
import { usePriceAdjust } from "@/features/products/hooks/usePriceAdjust";
import { useProductSheets } from "@/features/products/hooks/useProductSheets";

const BUTTON =
  "inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--color-border)] bg-white px-4 py-3 text-sm font-medium text-[var(--color-text-primary)] transition hover:bg-slate-50 disabled:opacity-60 sm:w-auto sm:py-2.5";

/** Importar e exportar produtos por planilha (Excel/CSV). */
export function ProductSheetActions() {
  const sheets = useProductSheets();
  const adjust = usePriceAdjust();

  return (
    <>
      <Can permission="products.create">
        <Link to="/products/import" className={BUTTON}>
          <Upload size={18} />
          Importar planilha
        </Link>
      </Can>
      <Can permission="products.edit">
        <button type="button" onClick={adjust.show} className={BUTTON}>
          <Percent size={18} />
          Reajustar preços
        </button>
        <PriceAdjustModal adjust={adjust} />
      </Can>
      <button type="button" onClick={sheets.exportProducts} disabled={sheets.isExporting} className={BUTTON}
        title={sheets.exportError ?? "Baixa todos os produtos numa planilha que abre no Excel"}>
        <Download size={18} />
        {sheets.isExporting ? "Exportando..." : "Exportar planilha"}
      </button>
      {sheets.exportError && <p role="alert" className="text-sm text-red-700 sm:self-center">{sheets.exportError}</p>}
    </>
  );
}
