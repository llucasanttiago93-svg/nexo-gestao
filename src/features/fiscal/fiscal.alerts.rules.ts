// Avisos da nota fiscal para o painel inicial. Funções puras.

import { getCertificateState } from "@/features/fiscal/fiscal.issuer.rules";

import type { FiscalSettings } from "@/features/fiscal/fiscal.types";

export interface FiscalAttentionCounts {
  rejected: number;
  error: number;
  /** Enviadas há mais de 1 hora e ainda sem resposta da SEFAZ. */
  stuck: number;
}

export interface FiscalAlert {
  id: string;
  tone: "danger" | "warning";
  text: string;
  link: string;
  action: string;
}

const plural = (count: number, one: string, many: string) => (count === 1 ? one : many);

function certificateAlert(settings: Pick<FiscalSettings, "certificateExpiresAt" | "providerAccount">, now: Date): FiscalAlert | null {
  if (!settings.providerAccount) return null;
  const state = getCertificateState(settings.certificateExpiresAt, now);
  if (state === "expired") {
    return {
      id: "certificate-expired",
      tone: "danger",
      text: "O certificado digital venceu: nenhuma nota sai até enviar o novo.",
      link: "/invoices/settings",
      action: "Enviar certificado",
    };
  }
  if (state === "expiring") {
    return {
      id: "certificate-expiring",
      tone: "warning",
      text: "O certificado digital vence em menos de 30 dias. Renove com a certificadora e envie o novo.",
      link: "/invoices/settings",
      action: "Ver certificado",
    };
  }
  return null;
}

export function buildFiscalAlerts(
  settings: Pick<FiscalSettings, "certificateExpiresAt" | "providerAccount">,
  counts: FiscalAttentionCounts,
  now = new Date(),
): FiscalAlert[] {
  const alerts: FiscalAlert[] = [];
  const certificate = certificateAlert(settings, now);
  if (certificate) alerts.push(certificate);

  const problems = counts.rejected + counts.error;
  if (problems > 0) {
    alerts.push({
      id: "documents-problems",
      tone: "danger",
      text: `${problems} ${plural(problems, "nota não foi autorizada", "notas não foram autorizadas")} e ${plural(problems, "precisa", "precisam")} de correção.`,
      link: "/invoices",
      action: "Ver notas",
    });
  }
  if (counts.stuck > 0) {
    alerts.push({
      id: "documents-stuck",
      tone: "warning",
      text: `${counts.stuck} ${plural(counts.stuck, "nota está", "notas estão")} esperando a SEFAZ há mais de 1 hora. Abra e clique em "Consultar situação".`,
      link: "/invoices",
      action: "Ver notas",
    });
  }
  return alerts;
}
