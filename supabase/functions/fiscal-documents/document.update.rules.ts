// O que gravar na nota depois de falar com o provedor. Funções puras, testadas.

import type { ProviderResult } from "./send.rules.ts";

export const WAITING_REASON =
  "O provedor não respondeu a tempo. Use \"Consultar situação\" daqui a alguns minutos antes de enviar de novo.";
export const NOT_SENT_REASON = "A nota não chegou à SEFAZ. Pode enviar de novo.";

interface CurrentDocument {
  provider_id: string | null;
  access_key: string | null;
}

/** Campos da nota a partir da resposta do provedor. Nunca apaga chave ou id já conhecidos. */
export function resultToValues(result: ProviderResult, current: CurrentDocument): Record<string, unknown> {
  const values: Record<string, unknown> = {
    status: result.status === "not_found" ? "error" : result.status,
    status_code: result.statusCode,
    status_reason: result.status === "not_found" ? NOT_SENT_REASON : result.reason,
  };

  const keep = (key: string, value: unknown) => {
    if (value !== null && value !== undefined) values[key] = value;
  };

  keep("provider_id", current.provider_id ?? result.providerId);
  keep("access_key", result.accessKey ?? current.access_key);
  keep("protocol", result.protocol);
  keep("pdf_url", result.pdfUrl);
  keep("xml_url", result.xmlUrl);
  keep("number", result.number);
  keep("series", result.series);

  if (result.status === "authorized") values.issued_at = result.issuedAt ?? new Date().toISOString();

  return values;
}

/** Resposta que encerra a tentativa de envio (não precisa reenviar). */
export function isFinal(result: ProviderResult): boolean {
  return result.status === "authorized" || result.status === "denied" || result.status === "cancelled";
}
