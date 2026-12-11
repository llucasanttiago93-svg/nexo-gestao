/** Regime tributário da empresa. */
export type TaxRegime = "mei" | "simples" | "simples_excess" | "presumido" | "real";

/** NF-e (modelo 55, venda em geral) ou NFC-e (modelo 65, cupom do caixa). */
export type FiscalModel = "nfe" | "nfce";

/** Homologação = ambiente de teste da SEFAZ (nota sem valor); produção = nota de verdade. */
export type FiscalEnvironment = "homologation" | "production";

export type FiscalDocumentStatus = "draft" | "processing" | "authorized" | "rejected" | "cancelled" | "error";

/** Situação do cliente perante o ICMS. */
export type IeStatus = "contributor" | "exempt" | "non_contributor";

/** Como a venda aconteceu (a nota pede essa informação). */
export type SalePresence = "in_person" | "remote" | "marketplace";

export interface FiscalSettings {
  id: string | null;
  taxRegime: TaxRegime;
  legalName: string;
  stateRegistration: string;
  municipalRegistration: string;
  cnae: string;
  environment: FiscalEnvironment;
  nfeSeries: number;
  nfeNextNumber: number;
  nfceSeries: number;
  nfceNextNumber: number;
  nfceCscId: string;
  nfceCscToken: string;
  icmsRate: number;
  simplesCreditRate: number;
  pisRate: number | null;
  cofinsRate: number | null;
  additionalInfo: string;
  certificateExpiresAt: string | null;
  providerSyncedAt: string | null;
}

export interface FiscalDocument {
  id: string;
  orderId: string | null;
  model: FiscalModel;
  environment: FiscalEnvironment;
  series: number;
  number: number | null;
  status: FiscalDocumentStatus;
  recipientName: string | null;
  recipientDocument: string | null;
  total: number;
  payload: InfNFe;
  accessKey: string | null;
  statusReason: string | null;
  issuedAt: string | null;
  cancelledAt: string | null;
  createdAt: string;
}

/** Conteúdo da nota no formato do provedor (espelha o XML da NF-e). */
export type InfNFe = Record<string, unknown>;

export interface GetFiscalDocumentsParams {
  page?: number;
  pageSize?: number;
  status?: FiscalDocumentStatus | "all";
}
