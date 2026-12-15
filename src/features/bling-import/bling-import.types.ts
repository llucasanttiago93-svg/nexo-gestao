/** Uma linha de planilha do Bling: cabeçalho normalizado (sem acento, minúsculo) → valor. */
export type BlingRecord = Record<string, string>;

/** Planilhas do backup, pelo nome do arquivo (ex.: "produtos.csv"). */
export type BlingFiles = Partial<Record<BlingFileName, BlingRecord[]>>;

export type BlingFileName =
  | "produtos.csv"
  | "contatos.csv"
  | "pedidos_venda.csv"
  | "contas_receber.csv"
  | "contas_pagar.csv"
  | "pedidos_compra.csv";

export interface ImportProduct {
  ref: string;
  name: string;
  sku: string;
  price: number;
  cost: number;
  stock: number;
  minStock: number;
  unit: string;
  ncm: string;
  cest: string;
  barcode: string;
  origin: number;
  active: boolean;
  category: string;
  brand: string;
  weightKg: number;
  widthCm: number;
  heightCm: number;
  lengthCm: number;
}

export interface ImportPerson {
  ref: string;
  name: string;
  document: string;
  email: string;
  phone: string;
  address: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
  zipCode: string;
  stateRegistration: string;
  notes: string;
  /** AAAA-MM-DD ou "". */
  since: string;
  birthDate: string;
}

export interface ImportOrderItem {
  name: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

/** Dados do comprador que vêm na própria venda (para criar o cliente quando ele não está nos contatos). */
export interface ImportBuyer {
  phone: string;
  email: string;
  address: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
  zipCode: string;
}

/** Situação do pedido no Nexo. */
export type ImportOrderStatus = "pending" | "processing" | "shipped" | "completed" | "cancelled";

export interface ImportOrder {
  ref: string;
  status: ImportOrderStatus;
  /** AAAA-MM-DD */
  date: string;
  customerDocument: string;
  customerName: string;
  paymentMethod: string;
  paymentStatus: "paid" | "pending" | "partially_paid";
  discount: number;
  shipping: number;
  total: number;
  notes: string;
  buyer: ImportBuyer;
  items: ImportOrderItem[];
}

export type ImportBillStatus = "open" | "partially_paid" | "paid";

/** Conta a receber ou a pagar (uma parcela). */
export interface ImportBill {
  ref: string;
  description: string;
  personDocument: string;
  personName: string;
  orderRef: string;
  category: string;
  account: string;
  dueDate: string;
  amount: number;
  paidAmount: number;
  paidAt: string;
  status: ImportBillStatus;
  paymentMethod: string;
  notes: string;
}

export interface ImportPurchaseItem {
  name: string;
  sku: string;
  quantity: number;
  unitCost: number;
  total: number;
}

export interface ImportPurchase {
  ref: string;
  number: number;
  date: string;
  supplierDocument: string;
  supplierName: string;
  total: number;
  notes: string;
  items: ImportPurchaseItem[];
}

export interface ImportFinanceSetup {
  accounts: { name: string; type: "cash" | "bank" | "digital_account" | "credit_card" }[];
  categories: { name: string; type: "income" | "expense" }[];
}

/** Nota antiga emitida pela empresa (só consulta no Nexo). */
export interface ImportInvoice {
  ref: string;
  key: string;
  model: "nfe" | "nfce";
  series: number;
  number: number;
  /** Data e hora de emissão (ISO). */
  issuedAt: string;
  total: number;
  recipientName: string;
  recipientDocument: string;
  protocol: string;
  cancelled: boolean;
  /** Itens no formato da nota (cProd, xProd, NCM, CFOP, qCom, vUnCom, vProd). */
  lines: Record<string, string | number>[];
  xml: string;
}

/** Nota de fornecedor: vira compra (o produto que faltar é cadastrado). */
export interface ImportSupplierInvoice {
  ref: string;
  number: string;
  date: string;
  supplierDocument: string;
  supplierName: string;
  total: number;
  items: { code: string; name: string; barcode: string | null; ncm: string | null; unit: string; quantity: number; unitCost: number }[];
}

/** Última NF-e da empresa no Bling: a próxima do Nexo continua dela. */
export interface ImportInvoiceNumbering {
  series: number;
  lastNumber: number;
  count: number;
}

export interface ImportPlan {
  products: ImportProduct[];
  customers: ImportPerson[];
  suppliers: ImportPerson[];
  orders: ImportOrder[];
  finance: ImportFinanceSetup;
  receivables: ImportBill[];
  payables: ImportBill[];
  purchases: ImportPurchase[];
  invoiceNumbering: ImportInvoiceNumbering | null;
  invoices: ImportInvoice[];
  supplierInvoices: ImportSupplierInvoice[];
  /** O que ficou de fora e por quê, para mostrar no resumo. */
  skipped: string[];
  /** Planilhas esperadas que não vieram no arquivo. */
  missingFiles: BlingFileName[];
}

export type ImportStepKey = "products" | "customers" | "suppliers" | "finance" | "orders" | "receivables" | "payables" | "purchases" | "invoices" | "fiscalDocuments" | "supplierInvoices";

export interface ImportProgress {
  step: ImportStepKey;
  done: number;
  total: number;
}

export type ImportResult = Record<ImportStepKey, number>;
