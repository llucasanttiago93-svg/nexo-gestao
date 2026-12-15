// O que toda transportadora integrada sabe fazer. Hoje: Correios (contrato).
// Para o Melhor Envio, basta um arquivo novo que cumpra ShippingProvider e entrar em providers.ts.

export type ProviderName = "correios" | "melhor_envio";
export type CarrierEnvironment = "homologation" | "production";

/** Remetente ou destinatário. */
export interface Party {
  name: string;
  document: string | null;
  phone: string | null;
  email: string | null;
  zipCode: string | null;
  street: string | null;
  number: string | null;
  complement: string | null;
  district: string | null;
  city: string | null;
  state: string | null;
}

/** Caixa do envio: peso em kg e medidas em cm. */
export interface PackageSize {
  weightKg: number;
  widthCm: number;
  heightCm: number;
  lengthCm: number;
}

export interface ContentItem {
  name: string;
  quantity: number;
  total: number;
}

export interface LabelRequest {
  serviceCode: string;
  orderNumber: number;
  sender: Party;
  recipient: Party;
  size: PackageSize;
  /** Itens (vão na declaração de conteúdo quando não há nota fiscal). */
  items: ContentItem[];
  /** NF-e autorizada do pedido, se houver. */
  invoice: { number: number | null; accessKey: string } | null;
}

export interface CreatedLabel {
  providerRef: string;
  trackingCode: string | null;
}

export interface QuoteOption {
  serviceCode: string;
  serviceName: string;
  price: number | null;
  days: number | null;
  /** Quando a cotação deste serviço falhou: o motivo em palavras simples. */
  problem: string | null;
}

export interface TrackingInfo {
  status: string | null;
  updatedAt: string | null;
}

export interface AccountInfo {
  contract: string | null;
  dr: string | null;
}

export interface ShippingProvider {
  /** Testa o acesso e devolve os dados do contrato. */
  verify(): Promise<AccountInfo>;
  quote(input: { from: string; to: string; size: PackageSize; service: { code: string; name: string } }): Promise<QuoteOption>;
  createLabel(request: LabelRequest): Promise<CreatedLabel>;
  /** PDF da etiqueta, em base64. */
  labelPdf(providerRef: string): Promise<string>;
  cancelLabel(providerRef: string): Promise<void>;
  track(trackingCode: string): Promise<TrackingInfo>;
}

/** Acesso aos Correios (o código de acesso é o segredo; vai cifrado no banco). */
export interface CorreiosSecret {
  user: string;
  accessCode: string;
  card: string;
}
