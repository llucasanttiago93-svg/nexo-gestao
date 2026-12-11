import { FISCAL_STATUS_LABELS } from "@/features/fiscal/fiscal.constants";

import type { FiscalDocument, FiscalModel } from "@/features/fiscal/fiscal.types";

/** "R$ 12,34" sem caracteres especiais de espaço (para texto da nota). */
export function formatMoneyText(value: number): string {
  return `R$ ${value.toFixed(2).replace(".", ",")}`;
}

export function getModelLabel(model: FiscalModel): string {
  return model === "nfe" ? "NF-e" : "NFC-e";
}

/** Ex.: "NF-e nº 123 (série 1)" ou "NF-e (rascunho)". */
export function describeDocument(document: Pick<FiscalDocument, "model" | "number" | "series">): string {
  const label = getModelLabel(document.model);
  return document.number ? `${label} nº ${document.number} (série ${document.series})` : `${label} (ainda sem número)`;
}

export function getStatusLabel(document: Pick<FiscalDocument, "status">): string {
  return FISCAL_STATUS_LABELS[document.status];
}

/** Chave de acesso em blocos de 4 números, como aparece no DANFE. */
export function formatAccessKey(key: string | null): string {
  return key ? key.replace(/(\d{4})(?=\d)/g, "$1 ") : "";
}

export function formatCurrency(value: number): string {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function formatDateTime(value: string | null): string {
  return value ? new Date(value).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) : "";
}

/** Cor do selo da situação. */
export function getStatusVariant(document: Pick<FiscalDocument, "status">): "default" | "success" | "warning" | "danger" {
  if (document.status === "authorized") return "success";
  if (document.status === "processing" || document.status === "draft") return "warning";
  if (document.status === "cancelled") return "default";
  return "danger";
}

export function getEnvironmentLabel(document: Pick<FiscalDocument, "environment">): string {
  return document.environment === "production" ? "Nota de verdade" : "Teste (sem valor fiscal)";
}

/** Itens gravados na nota, para mostrar na tela. */
export interface InvoiceLine {
  code: string;
  name: string;
  ncm: string;
  cfop: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export function getInvoiceLines(payload: Record<string, unknown>): InvoiceLine[] {
  const det = (payload.det as { prod?: Record<string, unknown> }[] | undefined) ?? [];

  return det.map(({ prod = {} }) => ({
    code: String(prod.cProd ?? ""),
    name: String(prod.xProd ?? ""),
    ncm: String(prod.NCM ?? ""),
    cfop: String(prod.CFOP ?? ""),
    quantity: Number(prod.qCom ?? 0),
    unitPrice: Number(prod.vUnCom ?? 0),
    total: Number(prod.vProd ?? 0),
  }));
}
