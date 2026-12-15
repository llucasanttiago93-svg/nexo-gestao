import type {
  FiscalDocument,
  FiscalDocumentStatus,
  FiscalEnvironment,
  FiscalModel,
  FiscalProviderName,
  InfNFe,
} from "@/features/fiscal/fiscal.types";

export interface FiscalDocumentRow {
  id: string;
  order_id: string | null;
  model: FiscalModel;
  environment: FiscalEnvironment;
  series: number;
  number: number | null;
  status: FiscalDocumentStatus;
  recipient_name: string | null;
  recipient_document: string | null;
  total: number | string;
  payload: InfNFe;
  /** "bling" = nota antiga importada do backup (migração 052). */
  provider: FiscalProviderName | "bling" | null;
  access_key: string | null;
  protocol: string | null;
  status_code: string | null;
  status_reason: string | null;
  pdf_url: string | null;
  xml_url: string | null;
  issued_at: string | null;
  cancelled_at: string | null;
  cancel_reason: string | null;
  created_at: string;
}

export const FISCAL_DOCUMENT_SELECT = `
  id, order_id, model, environment, series, number, status, recipient_name, recipient_document, total,
  payload, provider, access_key, protocol, status_code, status_reason, pdf_url, xml_url,
  issued_at, cancelled_at, cancel_reason, created_at
`;

/** Na listagem não precisa do conteúdo da nota. */
export const FISCAL_DOCUMENT_LIST_SELECT = FISCAL_DOCUMENT_SELECT.replace("payload,", "");

export function mapFiscalDocument(row: FiscalDocumentRow): FiscalDocument {
  return {
    id: row.id,
    orderId: row.order_id,
    model: row.model,
    environment: row.environment,
    series: row.series,
    number: row.number,
    status: row.status,
    recipientName: row.recipient_name,
    recipientDocument: row.recipient_document,
    total: Number(row.total),
    payload: row.payload ?? {},
    provider: row.provider === "bling" ? null : row.provider,
    imported: row.provider === "bling",
    accessKey: row.access_key,
    protocol: row.protocol,
    statusCode: row.status_code,
    statusReason: row.status_reason,
    pdfUrl: row.pdf_url,
    xmlUrl: row.xml_url,
    issuedAt: row.issued_at,
    cancelledAt: row.cancelled_at,
    cancelReason: row.cancel_reason,
    createdAt: row.created_at,
  };
}
