// Fechamento do mês para o contador. Funções puras.

import { digitsOnly } from "@/utils/documents";

import type { FiscalDocument } from "@/features/fiscal/fiscal.types";

export type ClosingDocument = Pick<
  FiscalDocument,
  "id" | "model" | "series" | "number" | "status" | "total" | "recipientName" | "recipientDocument" | "accessKey" | "issuedAt"
>;

export interface ClosingSummary {
  authorizedCount: number;
  authorizedTotal: number;
  cancelledCount: number;
  nfeCount: number;
  nfceCount: number;
}

/** Período do mês ("2026-12") em horário de Brasília, para filtrar pela data de emissão. */
export function getMonthRange(month: string): { from: string; to: string } {
  const [year, monthNumber] = month.split("-").map(Number);
  const next = monthNumber === 12 ? `${year + 1}-01` : `${year}-${String(monthNumber + 1).padStart(2, "0")}`;
  return { from: `${month}-01T00:00:00-03:00`, to: `${next}-01T00:00:00-03:00` };
}

/** Mês atual no formato "AAAA-MM" (horário de Brasília). */
export function getCurrentMonth(now = new Date()): string {
  const brasilia = new Date(now.getTime() - 3 * 60 * 60 * 1000);
  return brasilia.toISOString().slice(0, 7);
}

export function summarizeClosing(documents: ClosingDocument[]): ClosingSummary {
  const authorized = documents.filter((item) => item.status === "authorized");
  return {
    authorizedCount: authorized.length,
    authorizedTotal: Math.round(authorized.reduce((total, item) => total + item.total, 0) * 100) / 100,
    cancelledCount: documents.filter((item) => item.status === "cancelled").length,
    nfeCount: documents.filter((item) => item.model === "nfe").length,
    nfceCount: documents.filter((item) => item.model === "nfce").length,
  };
}

const csvCell = (value: string) => (/[;"\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value);

/** Planilha (CSV com ponto e vírgula, abre direto no Excel em português). */
export function buildClosingCsv(documents: ClosingDocument[]): string {
  const header = ["Tipo", "Série", "Número", "Data", "Situação", "Cliente", "CPF/CNPJ", "Valor", "Chave de acesso"];
  const rows = documents.map((item) => [
    item.model === "nfe" ? "NF-e" : "NFC-e",
    String(item.series),
    String(item.number ?? ""),
    item.issuedAt ? new Date(item.issuedAt).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "",
    item.status === "cancelled" ? "Cancelada" : "Autorizada",
    item.recipientName ?? "Consumidor final",
    digitsOnly(item.recipientDocument),
    item.total.toFixed(2).replace(".", ","),
    item.accessKey ?? "",
  ]);
  return `\uFEFF${[header, ...rows].map((row) => row.map(csvCell).join(";")).join("\r\n")}\r\n`;
}

/** Nome do XML dentro do .zip: pasta por tipo de nota + chave de acesso. */
export function getXmlFileName(document: ClosingDocument): string {
  const folder = document.model === "nfe" ? "NF-e" : "NFC-e";
  const name = document.accessKey ?? `${document.series}-${document.number ?? document.id}`;
  return `${folder}/${name}${document.status === "cancelled" ? "-cancelada" : ""}.xml`;
}
