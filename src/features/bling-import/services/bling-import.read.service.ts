import { toRecords } from "@/features/bling-import/bling-import.csv.rules";
import { BLING_FILES, buildImportPlan } from "@/features/bling-import/bling-import.plan.rules";
import { parseCsv } from "@/utils/csv";
import { decodeText, listZipNames, readZip } from "@/utils/unzip";

import type { BlingFileName, BlingFiles, ImportPlan } from "@/features/bling-import/bling-import.types";

const INVOICES_ZIP = "nfe.zip";
const isBlingFile = (name: string): name is BlingFileName => (BLING_FILES as string[]).includes(name);

/** Nomes dos XMLs das notas (o backup traz um nfe.zip dentro do .zip); sem ele, lista vazia. */
function readInvoiceNames(content: Uint8Array | undefined): string[] {
  if (!content) return [];
  try {
    return listZipNames(content);
  } catch {
    return [];
  }
}

/** Lê o backup .zip do Bling e monta o que vai ser importado. Não grava nada. */
export function readBlingBackup(data: Uint8Array): ImportPlan {
  let entries: Map<string, Uint8Array>;
  try {
    entries = readZip(data, (name) => isBlingFile(name) || name === INVOICES_ZIP);
  } catch {
    throw new Error("Não deu para abrir o arquivo. Envie o .zip do backup do Bling do jeito que ele foi baixado.");
  }

  const files: BlingFiles = {};
  for (const [name, content] of entries) {
    if (isBlingFile(name)) files[name] = toRecords(parseCsv(decodeText(content)));
  }

  if (Object.keys(files).length === 0) {
    throw new Error("Esse .zip não tem as planilhas do Bling (produtos, contatos, pedidos...). Confira se é o backup completo.");
  }
  return buildImportPlan(files, readInvoiceNames(entries.get(INVOICES_ZIP)));
}
