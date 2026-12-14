import { useMutation } from "@tanstack/react-query";

import { PRODUCT_SHEET_EXAMPLE } from "@/features/products/products.export.format";
import { buildProductsSheet } from "@/features/products/services/products-export.service";
import { downloadCsv, toCsv } from "@/utils/csv";
import { getLocalToday } from "@/utils/date-range";
import { getErrorMessage } from "@/utils/errors";

/** Baixar a planilha de produtos e a planilha modelo. */
export function useProductSheets() {
  const exportMutation = useMutation({
    mutationFn: buildProductsSheet,
    onSuccess: (csv) => downloadCsv(`produtos-${getLocalToday()}.csv`, csv),
  });

  return {
    exportProducts: () => exportMutation.mutate(),
    isExporting: exportMutation.isPending,
    exportError: exportMutation.error ? getErrorMessage(exportMutation.error, "Não foi possível exportar os produtos.") : null,
    downloadTemplate: () => downloadCsv("modelo-produtos.csv", toCsv(PRODUCT_SHEET_EXAMPLE)),
  };
}
