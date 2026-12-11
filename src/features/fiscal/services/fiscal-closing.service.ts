import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { buildClosingCsv, getMonthRange, getXmlFileName, summarizeClosing } from "@/features/fiscal/fiscal.closing.rules";
import { findIssuedFiscalDocuments } from "@/features/fiscal/repositories/fiscal-documents.repository";
import { getInvoiceFile } from "@/features/fiscal/services/fiscal-files.service";
import { createZip, type ZipEntry } from "@/utils/zip";

import type { ClosingSummary } from "@/features/fiscal/fiscal.closing.rules";
import type { FiscalDocument } from "@/features/fiscal/fiscal.types";

export interface MonthClosing {
  month: string;
  documents: FiscalDocument[];
  summary: ClosingSummary;
}

export interface ClosingPackage {
  blob: Blob;
  fileName: string;
  /** Notas cujo XML não veio (o resto do pacote sai mesmo assim). */
  missing: number;
}

export async function getMonthClosing(month: string): Promise<MonthClosing> {
  const documents = await findIssuedFiscalDocuments(await getCurrentOrganizationId(), getMonthRange(month));
  return { month, documents, summary: summarizeClosing(documents) };
}

const encoder = new TextEncoder();

async function fetchXml(document: FiscalDocument): Promise<ZipEntry | null> {
  try {
    const file = await getInvoiceFile(document.id, "xml");
    return { name: getXmlFileName(document), data: new Uint8Array(await file.blob.arrayBuffer()) };
  } catch {
    return null;
  }
}

/** .zip com os XMLs do mês e a planilha, para mandar ao contador. Busca 3 XMLs por vez. */
export async function buildClosingPackage(closing: MonthClosing, onProgress?: (done: number) => void): Promise<ClosingPackage> {
  const entries: ZipEntry[] = [];
  let done = 0;

  for (let index = 0; index < closing.documents.length; index += 3) {
    const batch = await Promise.all(closing.documents.slice(index, index + 3).map(fetchXml));
    entries.push(...batch.filter((entry): entry is ZipEntry => entry !== null));
    done += batch.length;
    onProgress?.(done);
  }

  entries.push({ name: `notas-${closing.month}.csv`, data: encoder.encode(buildClosingCsv(closing.documents)) });
  const zip = createZip(entries);

  return {
    blob: new Blob([zip], { type: "application/zip" }),
    fileName: `notas-fiscais-${closing.month}.zip`,
    missing: closing.documents.length - (entries.length - 1),
  };
}
