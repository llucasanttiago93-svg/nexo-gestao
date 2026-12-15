import { getCancelledKey, getInvoiceKey, getIssuerDocument, parseOwnInvoice } from "@/features/bling-import/bling-import.nfe.rules";
import { parseNfeXml } from "@/features/purchases/purchases.nfe-xml";
import { decodeText, readZip } from "@/utils/unzip";

import type { BackupInvoices } from "@/features/bling-import/bling-import.plan.rules";
import type { ImportSupplierInvoice } from "@/features/bling-import/bling-import.types";

/** Nota de fornecedor → compra. Nota que não dá para ler fica de fora. */
function toSupplierInvoice(xml: string): ImportSupplierInvoice | null {
  try {
    const invoice = parseNfeXml(xml);
    return {
      ref: `nfe:${getInvoiceKey(xml)}`,
      number: invoice.number,
      date: invoice.issueDate,
      supplierDocument: invoice.supplier.document,
      supplierName: invoice.supplier.tradeName || invoice.supplier.name,
      total: invoice.total,
      items: invoice.items.map((item) => ({
        code: item.code, name: item.name, barcode: item.barcode, ncm: item.ncm, unit: item.unit, quantity: item.quantity, unitCost: item.unitCost,
      })),
    };
  } catch {
    return null;
  }
}

/** Empresa = o CNPJ com mais notas no zip; o resto são notas de fornecedores. */
function findCompanyDocument(xmls: string[]): string {
  const counts = new Map<string, number>();
  for (const xml of xmls) {
    const document = getIssuerDocument(xml);
    if (document) counts.set(document, (counts.get(document) ?? 0) + 1);
  }
  return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "";
}

/** Lê o nfe.zip que vem dentro do backup: notas da empresa (com as canceladas) e de fornecedores. */
export function readBackupInvoices(content: Uint8Array | undefined): BackupInvoices {
  if (!content) return { fileNames: [], own: [], supplier: [] };
  let entries: Map<string, Uint8Array>;
  try {
    entries = readZip(content, (name) => name.toLowerCase().endsWith(".xml"));
  } catch {
    return { fileNames: [], own: [], supplier: [] };
  }

  const xmls = [...entries.values()].map(decodeText);
  const cancelled = new Set(xmls.map(getCancelledKey).filter((key): key is string => Boolean(key)));
  const notes = xmls.filter((xml) => !getCancelledKey(xml));
  const company = findCompanyDocument(notes);

  const own = notes.filter((xml) => getIssuerDocument(xml) === company).map(parseOwnInvoice)
    .filter((invoice) => invoice !== null)
    .map((invoice) => ({ ...invoice, cancelled: cancelled.has(invoice.key) }));
  const supplier = notes.filter((xml) => getIssuerDocument(xml) !== company).map(toSupplierInvoice)
    .filter((invoice): invoice is ImportSupplierInvoice => invoice !== null);

  return { fileNames: [...entries.keys()], own, supplier };
}
