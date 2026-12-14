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

/** Separador mais provável, olhando a primeira linha (ponto e vírgula, vírgula ou tab). */
function detectSeparator(text: string): string {
  const firstLine = text.split(/\r?\n/, 1)[0] ?? "";
  const counts = [";", ",", "\t"].map((separator) => ({ separator, count: firstLine.split(separator).length }));
  return counts.sort((a, b) => b.count - a.count)[0].separator;
}

/** Lê um CSV (com aspas, quebras de linha dentro de aspas e separador detectado). Ignora linhas vazias. */
export function parseCsv(input: string): string[][] {
  const text = input.replace(/^\uFEFF/, "");
  const separator = detectSeparator(text);
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  const pushRow = () => {
    row.push(cell);
    if (row.some((value) => value.trim() !== "")) rows.push(row);
    row = [];
    cell = "";
  };

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (quoted) {
      if (char === '"' && text[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"') quoted = true;
    else if (char === separator) {
      row.push(cell);
      cell = "";
    } else if (char === "\n") pushRow();
    else if (char !== "\r") cell += char;
  }
  pushRow();
  return rows;
}
