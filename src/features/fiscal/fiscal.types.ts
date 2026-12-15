/** Regime tributário da empresa. */
export type TaxRegime = "mei" | "simples" | "simples_excess" | "presumido" | "real";

/** NF-e (modelo 55, venda em geral) ou NFC-e (modelo 65, cupom do caixa). */
export type FiscalModel = "nfe" | "nfce";

/** Homologação = ambiente de teste da SEFAZ (nota sem valor); produção = nota de verdade. */
export type FiscalEnvironment = "homologation" | "production";

export type FiscalDocumentStatus =
  | "draft"
  | "processing"
  | "authorized"
  | "rejected"
  | "denied"
  | "cancelled"
  | "error";

/** Empresa que transmite a nota para a SEFAZ (cobra por nota). */
export type FiscalProviderName = "dadosjah" | "dotcompany";

/** Situação do cliente perante o ICMS. */
export type IeStatus = "contributor" | "exempt" | "non_contributor";

/** Como a venda aconteceu (a nota pede essa informação). */
export type SalePresence = "in_person" | "remote" | "marketplace";

/** Marketplace onde a empresa vende (vai na NF-e como intermediador da venda). */
export interface FiscalMarketplace {
  id: string;
  name: string;
  cnpj: string;
  /** Nome ou código da sua loja dentro do marketplace. */
  sellerId: string;
}

export interface FiscalSettings {
  id: string | null;
  taxRegime: TaxRegime;
  legalName: string;
  stateRegistration: string;
  municipalRegistration: string;
  cnae: string;
  environment: FiscalEnvironment;
  provider: FiscalProviderName;
  nfeSeries: number;
  nfeNextNumber: number;
  nfceSeries: number;
  nfceNextNumber: number;
  testNfeNextNumber: number;
  testNfceNextNumber: number;
  nfceCscId: string;
  icmsRate: number;
  simplesCreditRate: number;
  pisRate: number | null;
  cofinsRate: number | null;
  additionalInfo: string;
  certificateExpiresAt: string | null;
  certificateHolder: string | null;
  /** Login (e-mail) ou final da chave do provedor conectado; vazio = não conectado. */
  providerAccount: string | null;
  providerSyncedAt: string | null;
  marketplaces: FiscalMarketplace[];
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
  provider: FiscalProviderName | null;
  /** Nota antiga trazida do backup do Bling: só consulta (não envia, não cancela). */
  imported: boolean;
  accessKey: string | null;
  protocol: string | null;
  statusCode: string | null;
  statusReason: string | null;
  pdfUrl: string | null;
  xmlUrl: string | null;
  issuedAt: string | null;
  cancelledAt: string | null;
  cancelReason: string | null;
  createdAt: string;
}

export interface FiscalDocumentsResult {
  documents: FiscalDocument[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/** Conteúdo da nota no formato do provedor (espelha o XML da NF-e). */
export type InfNFe = Record<string, unknown>;

export interface GetFiscalDocumentsParams {
  page?: number;
  pageSize?: number;
  status?: FiscalDocumentStatus | "all";
}

/** Carta de correção (CC-e) registrada na SEFAZ. */
export interface FiscalCorrection {
  id: string;
  sequence: number;
  correction: string;
  protocol: string | null;
  createdAt: string;
}
