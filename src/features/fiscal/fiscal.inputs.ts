import type { FiscalDocumentStatus, FiscalEnvironment, FiscalModel, SalePresence, TaxRegime } from "@/features/fiscal/fiscal.types";
import type { PeriodSelection } from "@/utils/period";

/** Dados que a pessoa preenche na configuração da nota fiscal. */
export interface FiscalSettingsInput {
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
  icmsRate: number;
  simplesCreditRate: number;
  pisRate: number | null;
  cofinsRate: number | null;
  additionalInfo: string;
}

export interface ConnectProviderInput {
  provider: "dadosjah" | "dotcompany";
  email?: string;
  password?: string;
  apiKey?: string;
}

export interface CertificateInput {
  file: File;
  password: string;
}

export interface NfceCscInput {
  id: string;
  token: string;
}

/** Como emitir a nota de um pedido. */
export interface IssueFromOrderInput {
  orderId: string;
  model: FiscalModel;
  presence: SalePresence;
  /** Só quando a venda foi por marketplace. */
  marketplaceId?: string | null;
}

export interface FiscalDocumentsFilter {
  page?: number;
  pageSize?: number;
  status?: FiscalDocumentStatus | "all";
  /** Data da nota; sem ela, todas as datas. */
  period?: PeriodSelection | null;
  /** Número da nota ou nome do cliente. */
  search?: string;
}

/** O que a consulta da lista usa (o período já convertido em intervalo). */
export interface FiscalDocumentsQuery {
  status?: FiscalDocumentStatus | "all";
  createdFrom?: string;
  createdTo?: string;
  number?: number;
  recipient?: string;
}
