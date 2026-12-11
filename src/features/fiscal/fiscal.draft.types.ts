import type { FiscalModel, IeStatus, SalePresence, TaxRegime } from "@/features/fiscal/fiscal.types";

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
  presence: SalePresence;
  intermediary: FiscalIntermediary | null;
}
