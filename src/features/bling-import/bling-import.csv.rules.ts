import { normalizeHeader } from "@/utils/sheet-columns";

import type { BlingRecord } from "@/features/bling-import/bling-import.types";

/** Linhas do CSV (a primeira é o cabeçalho) viram registros "coluna → valor", sem espaços e tabs sobrando. */
export function toRecords(rows: string[][]): BlingRecord[] {
  const [header, ...body] = rows;
  if (!header) return [];
  const keys = header.map(normalizeHeader);

  return body.map((cells) => {
    const record: BlingRecord = {};
    keys.forEach((key, index) => {
      const value = (cells[index] ?? "").replace(/\t/g, "").trim();
      // Coluna repetida (ex.: "Marca" e "marca"): a vazia não apaga a preenchida.
      if (value || !(key in record)) record[key] = value;
    });
    return record;
  });
}

/** "1.234,56" → 1234.56; "12,5000" → 12.5; vazio ou inválido → 0. */
export function parseBlingNumber(text: string | undefined): number {
  const value = (text ?? "").replace(/[R$\s%]/g, "");
  if (!value) return 0;
  const normalized = value.includes(",") ? value.replace(/\./g, "").replace(",", ".") : value;
  const number = Number(normalized);
  return Number.isFinite(number) ? number : 0;
}

/** "21/07/2022" → "2022-07-21"; formato inválido → "". */
export function parseBlingDate(text: string | undefined): string {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})/.exec((text ?? "").trim());
  return match ? `${match[3]}-${match[2]}-${match[1]}` : "";
}

export const onlyDigits = (text: string | undefined) => (text ?? "").replace(/\D/g, "");

/** Arredonda para centavos. */
export const toCents = (value: number) => Math.round(value * 100) / 100;

/** Forma de pagamento do Bling (texto livre) → código do Nexo; "" quando não dá para saber. */
export function mapPaymentMethod(text: string): string {
  const value = normalizeHeader(text);
  if (!value) return "";
  if (value.includes("pix")) return "pix";
  if (value.includes("dinheiro")) return "cash";
  if (value.includes("debito")) return "debit_card";
  if (value.includes("credito")) return "credit_card";
  if (value.includes("boleto")) return "boleto";
  if (value.includes("fiado") || value.includes("prazo")) return "on_account";
  if (value.includes("transfer")) return "bank_transfer";
  return "other";
}
