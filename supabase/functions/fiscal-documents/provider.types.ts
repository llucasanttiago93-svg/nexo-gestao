import type { FiscalEnvironment, FiscalModel, InfNFe, ProviderResult } from "./send.rules.ts";

export type ProviderName = "dadosjah" | "dotcompany";

export interface CertificateInfo {
  holder: string | null;
  document: string | null;
  expiresAt: string | null;
}

/** Nota já enviada, para consultar ou cancelar. */
export interface DocumentRef {
  documentId: string;
  model: FiscalModel;
  environment: FiscalEnvironment;
  stateCode: number;
  accessKey: string | null;
  protocol: string | null;
  providerId: string | null;
  /** CNPJ da empresa que emitiu (autor dos eventos). */
  issuerDocument: string;
}

export interface EmitRequest {
  documentId: string;
  model: FiscalModel;
  environment: FiscalEnvironment;
  /** Nota pronta (com número, data e ambiente). */
  payload: InfNFe;
}

/** Ambiente e numeração da empresa, para o provedor que controla a numeração. */
export interface IssuerOptions {
  environment: FiscalEnvironment;
  nfeSeries: number;
  nfceSeries: number;
  /** Próximo número de verdade (ex.: continuar do Bling). O provedor só aplica se for para avançar. */
  nextNumbers: { nfe: number; nfce: number } | null;
}

export interface CancelResult {
  accepted: boolean;
  code: string | null;
  reason: string | null;
  protocol: string | null;
}

export interface CorrectionRequest {
  text: string;
  /** nSeqEvento: 1 na primeira carta, 2 na segunda... */
  sequence: number;
  eventDate: string;
}

export interface CorrectionResult extends CancelResult {
  /** Sequência que o provedor registrou (pode ajustar a nossa). */
  sequence?: number | null;
}

export type FileKind = "pdf" | "xml";

export interface ProviderFile {
  base64: string;
  contentType: string;
}

export interface FiscalProvider {
  /** true = o provedor escolhe o número da nota (Dotcompany). */
  readonly numbersOwnedByProvider: boolean;
  verify(): Promise<void>;
  configureIssuer(emit: Record<string, unknown>, options: IssuerOptions): Promise<void>;
  uploadCertificate(fileBase64: string, password: string, extension: string): Promise<CertificateInfo>;
  setNfceCsc(id: string, token: string): Promise<void>;
  emit(request: EmitRequest): Promise<ProviderResult>;
  query(ref: DocumentRef): Promise<ProviderResult>;
  cancel(ref: DocumentRef, reason: string, eventDate: string): Promise<CancelResult>;
  correct(ref: DocumentRef, request: CorrectionRequest): Promise<CorrectionResult>;
  /** PDF (DANFE) ou XML da nota autorizada. null = o provedor não entrega por aqui (use o link). */
  download(ref: DocumentRef, kind: FileKind): Promise<ProviderFile | null>;
}

export interface DadosJahSecret {
  email: string;
  password: string;
}

export interface DotcompanySecret {
  apiKey: string;
}
