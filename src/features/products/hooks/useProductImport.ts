import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { categoriesQueryKeys } from "@/features/categories/hooks/categories.keys";
import { productsQueryKeys } from "@/features/products/hooks/products.keys";
import { buildImportRows, type ImportRow } from "@/features/products/products.import.row";
import { getMissingColumns, mapColumns } from "@/features/products/products.import.rules";
import { importProducts } from "@/features/products/services/products-import.service";
import { useRowSelection } from "@/hooks/useRowSelection";
import { parseCsv } from "@/utils/csv";
import { getErrorMessage } from "@/utils/errors";
import { getFileExtension, readTextFile } from "@/utils/files";
import { matchesText } from "@/utils/text-search";

interface Sheet {
  fileName: string;
  rows: ImportRow[];
  missingColumns: string[];
}

/** Importar produtos: ler a planilha, mostrar a conferência e salvar. */
export function useProductImport() {
  const queryClient = useQueryClient();
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [readError, setReadError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [search, setSearch] = useState("");
  const selection = useRowSelection();

  const mutation = useMutation({
    mutationFn: (rows: ImportRow[]) => importProducts(rows, setProgress),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: productsQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: categoriesQueryKeys.all });
    },
  });

  async function selectFile(file: File) {
    setReadError(null);
    mutation.reset();
    if (getFileExtension(file.name) !== "csv") {
      setSheet(null);
      setReadError('Use uma planilha em CSV. No Excel: "Salvar como" › "CSV (separado por vírgulas)". No Bling: Produtos › Exportar › CSV.');
      return;
    }
    selection.reset();
    setSearch("");
    const table = parseCsv(await readTextFile(file));
    const columns = mapColumns(table[0] ?? []);
    setSheet({ fileName: file.name, rows: buildImportRows(table, columns), missingColumns: getMissingColumns(columns) });
  }

  const validRows = sheet?.rows.filter((row) => row.data) ?? [];
  // Só entram as linhas sem erro que continuam marcadas.
  const chosenRows = validRows.filter((row) => selection.isSelected(row.line));
  const shownRows = (sheet?.rows ?? []).filter((row) => matchesText(search, [row.data?.name, row.data?.sku, row.data?.barcode, ...row.categoryPath]));

  return {
    sheet,
    readError,
    search, setSearch,
    selection,
    shownRows,
    selectShown: (selected: boolean) => selection.setMany(shownRows.filter((row) => row.data).map((row) => row.line), selected),
    selectedCount: chosenRows.length,
    validCount: validRows.length,
    errorCount: (sheet?.rows.length ?? 0) - validRows.length,
    selectFile: (file: File) => void selectFile(file).catch((error: unknown) => setReadError(getErrorMessage(error, "Não foi possível ler a planilha."))),
    start: () => {
      setProgress(0);
      mutation.mutate(chosenRows);
    },
    reset: () => {
      setSheet(null);
      setReadError(null);
      mutation.reset();
    },
    isImporting: mutation.isPending,
    progress,
    result: mutation.data ?? null,
    importError: mutation.error ? getErrorMessage(mutation.error, "Não foi possível importar os produtos.") : null,
  };
}
