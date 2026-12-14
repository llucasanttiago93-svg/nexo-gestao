import type { ImportInvoiceNumbering } from "@/features/bling-import/bling-import.types";

interface InvoiceKey {
  issuer: string;
  model: string;
  series: number;
  number: number;
}

/** Chave de acesso de 44 dígitos no nome do XML ("3520...-nfe.xml"). Notas canceladas ("-can") contam igual. */
export function parseInvoiceKey(fileName: string): InvoiceKey | null {
  const match = /(\d{44})/.exec(fileName);
  if (!match) return null;
  const key = match[1];
  return { issuer: key.slice(6, 20), model: key.slice(20, 22), series: Number(key.slice(22, 25)), number: Number(key.slice(25, 34)) };
}

/**
 * Última NF-e (modelo 55) da empresa. O backup também traz notas de fornecedores:
 * a empresa é o CNPJ com mais notas. A série usada é a da nota mais recente dela.
 */
export function findInvoiceNumbering(fileNames: string[]): ImportInvoiceNumbering | null {
  const keys = fileNames.map(parseInvoiceKey).filter((key): key is InvoiceKey => key !== null && key.model === "55");
  if (keys.length === 0) return null;

  const counts = new Map<string, number>();
  for (const key of keys) counts.set(key.issuer, (counts.get(key.issuer) ?? 0) + 1);
  const issuer = [...counts].sort((a, b) => b[1] - a[1])[0][0];
  const own = keys.filter((key) => key.issuer === issuer);

  const bySeries = new Map<number, number>();
  for (const key of own) bySeries.set(key.series, Math.max(bySeries.get(key.series) ?? 0, key.number));
  const [series, lastNumber] = [...bySeries].sort((a, b) => b[1] - a[1])[0];
  return { series, lastNumber, count: own.length };
}
