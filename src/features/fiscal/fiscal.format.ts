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
