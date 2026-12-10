export type CsvCell = string | number | null | undefined;

/** Separador usado pelo Excel em português. */
const SEPARATOR = ";";

function formatCell(cell: CsvCell): string {
  if (cell === null || cell === undefined) return "";

  const text = typeof cell === "number" ? String(cell).replace(".", ",") : cell;

  return /[";\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Monta um CSV (separado por ponto e vírgula, decimal com vírgula). */
export function toCsv(rows: CsvCell[][]): string {
  return rows.map((row) => row.map(formatCell).join(SEPARATOR)).join("\r\n");
}

/** Baixa um texto como arquivo. O BOM faz o Excel ler os acentos certo. */
export function downloadCsv(fileName: string, content: string): void {
  const blob = new Blob(["﻿", content], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
