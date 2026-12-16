import type { FiscalModel, FiscalSettings, IeStatus, InfNFe, SalePresence, TaxRegime } from "@/features/fiscal/fiscal.types";

export interface FiscalAddress {
  street: string;
  number: string;
  complement: string;
  district: string;
  /** Código IBGE da cidade (7 números). */
  cityCode: string;
  city: string;
  state: string;
  zipCode: string;
}

/** Empresa que emite a nota. */
export interface FiscalIssuer {
  cnpj: string;
  legalName: string;
  tradeName: string;
  stateRegistration: string;
  municipalRegistration: string;
  cnae: string;
  regime: TaxRegime;
  address: FiscalAddress;
  phone: string;
  additionalInfo: string;
  icmsRate: number;
  simplesCreditRate: number;
  pisRate: number | null;
  cofinsRate: number | null;
}

/** Cliente da nota. Na NFC-e é opcional (CPF na nota). */
export interface FiscalRecipient {
  name: string;
  document: string;
  ieStatus: IeStatus;
  stateRegistration: string;
  email: string;
  address: FiscalAddress | null;
}

export interface FiscalItemInput {
  productId: string | null;
  sku: string;
  name: string;
  barcode: string | null;
  ncm: string | null;
  cest: string | null;
  unit: string;
  origin: number;
  icmsSt: boolean;
  quantity: number;
  unitPrice: number;
  /** Desconto dado no próprio item, em reais (PDV). */
  discount?: number;
}

/** Marketplace que intermediou a venda. */
export interface FiscalIntermediary {
  cnpj: string;
  /** Identificação da loja/vendedor no marketplace. */
  sellerId: string;
}

export interface FiscalDraftInput {
  model: FiscalModel;
  issuer: FiscalIssuer;
  recipient: FiscalRecipient | null;
  items: FiscalItemInput[];
  discount: number;
  shipping: number;
  paymentMethod: string | null;
  /** Pagamento dividido (PDV): uma linha por forma. Vazio = usa `paymentMethod` com o total. */
  payments?: { method: string; amount: number }[];
  presence: SalePresence;
  intermediary: FiscalIntermediary | null;
}

/** Nota montada a partir da venda (antes do número e da data). */
export interface FiscalDraft {
  payload: InfNFe;
  total: number;
  recipientName: string | null;
  recipientDocument: string | null;
}

/** Prévia da nota de um pedido: o que vai ser emitido e o que falta corrigir. */
export interface OrderInvoicePreview {
  orderNumber: number;
  settings: FiscalSettings;
  input: FiscalDraftInput;
  draft: FiscalDraft;
  problems: string[];
  warnings: string[];
}
