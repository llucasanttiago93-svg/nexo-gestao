import type { ImportStepKey } from "@/features/bling-import/bling-import.types";

export const IMPORT_STEP_LABELS: Record<ImportStepKey, string> = {
  products: "Produtos e categorias",
  customers: "Clientes",
  suppliers: "Fornecedores",
  finance: "Caixas, bancos e categorias do financeiro",
  orders: "Vendas antigas",
  receivables: "Fiado em aberto",
  payables: "Contas a pagar",
  purchases: "Compras",
  invoices: "Numeração da nota fiscal",
  fiscalDocuments: "Notas fiscais antigas",
  supplierInvoices: "Compras pelas notas dos fornecedores",
};

export const IMPORT_STEP_ORDER: ImportStepKey[] = ["products", "customers", "suppliers", "finance", "orders", "receivables", "payables", "purchases", "supplierInvoices", "invoices", "fiscalDocuments"];
