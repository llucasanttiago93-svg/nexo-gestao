import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { buildCustomerRows, mapCustomerColumns, type CustomerImportRow } from "@/features/customers/customers.import.rules";
import { customersQueryKeys } from "@/features/customers/hooks/customers.keys";
import { buildCustomersSheet, importCustomers } from "@/features/customers/services/customers-sheet.service";
import { useRowSelection } from "@/hooks/useRowSelection";
import { downloadCsv, parseCsv } from "@/utils/csv";
import { getLocalToday } from "@/utils/date-range";
import { getErrorMessage } from "@/utils/errors";
import { getFileExtension, readTextFile } from "@/utils/files";
import { matchesText } from "@/utils/text-search";

/** Importar clientes de planilha (com conferência) e exportar todos. */
export function useCustomerSheets() {
  const queryClient = useQueryClient();
  const [rows, setRows] = useState<CustomerImportRow[] | null>(null);
  const [fileName, setFileName] = useState("");
  const [readError, setReadError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [search, setSearch] = useState("");
  const selection = useRowSelection();

  const importMutation = useMutation({
    mutationFn: (valid: CustomerImportRow[]) => importCustomers(valid, setProgress),
    onSettled: () => void queryClient.invalidateQueries({ queryKey: customersQueryKeys.all }),
  });
  const exportMutation = useMutation({
    mutationFn: buildCustomersSheet,
    onSuccess: (csv) => downloadCsv(`clientes-${getLocalToday()}.csv`, csv),
  });

  async function selectFile(file: File) {
    setReadError(null);
    importMutation.reset();
    if (getFileExtension(file.name) !== "csv") {
      setRows(null);
      setReadError('Use uma planilha em CSV. No Excel: "Salvar como" › "CSV". No Bling: Contatos › Exportar › CSV.');
      return;
    }
    selection.reset();
    setSearch("");
    const table = parseCsv(await readTextFile(file));
    const columns = mapCustomerColumns(table[0] ?? []);
    if (columns.name === undefined) {
      setRows(null);
      setReadError("A planilha precisa ter a coluna Nome na primeira linha.");
      return;
    }
    setFileName(file.name);
    setRows(buildCustomerRows(table, columns));
  }

  const valid = rows?.filter((row) => row.data) ?? [];
  // Só entram as linhas sem erro que continuam marcadas.
  const chosen = valid.filter((row) => selection.isSelected(row.line));
  const shownRows = valid.filter((row) => matchesText(search, [row.data?.name, row.data?.document, row.data?.phone, row.data?.email, row.data?.city]));

  return {
    rows, fileName, readError, progress,
    search, setSearch, selection, shownRows,
    selectShown: (selected: boolean) => selection.setMany(shownRows.map((row) => row.line), selected),
    selectedCount: chosen.length,
    validCount: valid.length,
    errorRows: rows?.filter((row) => !row.data) ?? [],
    selectFile: (file: File) => void selectFile(file).catch((error: unknown) => setReadError(getErrorMessage(error, "Não foi possível ler a planilha."))),
    start: () => { setProgress(0); importMutation.mutate(chosen); },
    reset: () => { setRows(null); setReadError(null); importMutation.reset(); },
    isImporting: importMutation.isPending,
    result: importMutation.data ?? null,
    importError: importMutation.error ? getErrorMessage(importMutation.error, "Não foi possível importar os clientes.") : null,
    exportCustomers: () => exportMutation.mutate(),
    isExporting: exportMutation.isPending,
  };
}
