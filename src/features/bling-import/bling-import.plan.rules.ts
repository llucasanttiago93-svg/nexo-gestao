import { buildContacts } from "@/features/bling-import/bling-import.contacts.rules";
import {
  buildFinanceSetup,
  buildPayables,
  buildReceivables,
  getCancelledOrders,
  getOpenOrders,
} from "@/features/bling-import/bling-import.finance.rules";
import { findInvoiceNumbering } from "@/features/bling-import/bling-import.invoices.rules";
import type { ImportInvoice, ImportSupplierInvoice } from "@/features/bling-import/bling-import.types";
import { buildOrders, getSoldProductNames } from "@/features/bling-import/bling-import.orders.rules";
import { buildProducts } from "@/features/bling-import/bling-import.products.rules";
import { buildPurchases } from "@/features/bling-import/bling-import.purchases.rules";

import type { BlingFileName, BlingFiles, ImportPlan } from "@/features/bling-import/bling-import.types";

export const BLING_FILES: BlingFileName[] = [
  "produtos.csv",
  "contatos.csv",
  "pedidos_venda.csv",
  "contas_receber.csv",
  "contas_pagar.csv",
  "pedidos_compra.csv",
];

const plural = (count: number, one: string, many: string) => `${count.toLocaleString("pt-BR")} ${count === 1 ? one : many}`;

/** Tudo o que vai entrar no Nexo, a partir das planilhas do backup. Não grava nada. */
export interface BackupInvoices {
  fileNames: string[];
  own: ImportInvoice[];
  supplier: ImportSupplierInvoice[];
}

const NO_INVOICES: BackupInvoices = { fileNames: [], own: [], supplier: [] };

export function buildImportPlan(files: BlingFiles, invoices: BackupInvoices = NO_INVOICES): ImportPlan {
  const sales = files["pedidos_venda.csv"] ?? [];
  const receivables = buildReceivables(files["contas_receber.csv"] ?? []);
  const payables = buildPayables(files["contas_pagar.csv"] ?? []);
  const products = buildProducts(files["produtos.csv"] ?? [], getSoldProductNames(sales));
  const contacts = buildContacts(files["contatos.csv"] ?? []);
  const orders = buildOrders(sales, getOpenOrders(receivables), getCancelledOrders(files["contas_receber.csv"] ?? []));
  const purchases = buildPurchases(files["pedidos_compra.csv"] ?? []);
  const paidReceivables = (files["contas_receber.csv"] ?? []).length - receivables.length;

  const skipped = [
    products.skipped > 0 && `${plural(products.skipped, "produto excluído", "produtos excluídos")} no Bling que nunca foram vendidos`,
    contacts.skipped > 0 && `${plural(contacts.skipped, "contato", "contatos")} excluídos ou que não são clientes nem fornecedores (contador, vendedor...)`,
    orders.skipped > 0 && `${plural(orders.skipped, "venda", "vendas")} sem data ou sem produto`,
    paidReceivables > 0 && `${plural(paidReceivables, "conta a receber já paga ou cancelada", "contas a receber já pagas ou canceladas")} (as vendas já mostram esse dinheiro)`,
    purchases.skipped > 0 && `${plural(purchases.skipped, "linha de compra em aberto", "linhas de compras em aberto")} (mercadoria que ainda não chegou)`,
  ].filter((text): text is string => Boolean(text));

  return {
    products: products.products,
    customers: contacts.customers,
    suppliers: contacts.suppliers,
    orders: orders.orders,
    finance: buildFinanceSetup(receivables, payables),
    receivables,
    payables,
    purchases: purchases.purchases,
    invoiceNumbering: findInvoiceNumbering(invoices.fileNames),
    invoices: invoices.own,
    supplierInvoices: invoices.supplier,
    skipped,
    missingFiles: BLING_FILES.filter((name) => !files[name]),
  };
}

export interface PlanSummaryLine {
  label: string;
  count: number;
  detail: string;
}

/** Linhas do resumo mostrado antes de importar. */
export function summarizePlan(plan: ImportPlan): PlanSummaryLine[] {
  const openReceivable = plan.receivables.reduce((sum, bill) => sum + bill.amount - bill.paidAmount, 0);
  const openPayable = plan.payables.filter((bill) => bill.status !== "paid").reduce((sum, bill) => sum + bill.amount - bill.paidAmount, 0);
  const money = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const activeProducts = plan.products.filter((product) => product.active).length;
  const dates = plan.orders.map((order) => order.date).sort();
  const period = dates.length ? `de ${dates[0].split("-").reverse().join("/")} a ${dates[dates.length - 1].split("-").reverse().join("/")}` : "";

  const invoices = plan.invoiceNumbering;
  const lines = [
    { label: "Produtos", count: plan.products.length, detail: `${activeProducts} ativos, com estoque e preço de hoje` },
    { label: "Clientes", count: plan.customers.length, detail: "com endereço, telefone e CPF/CNPJ" },
    { label: "Fornecedores", count: plan.suppliers.length, detail: "" },
    { label: "Vendas antigas", count: plan.orders.length, detail: `${period}; entram como histórico, sem mexer no estoque nem no caixa` },
    { label: "Fiado em aberto", count: plan.receivables.length, detail: `${money(openReceivable)} a receber dos clientes` },
    { label: "Contas a pagar", count: plan.payables.length, detail: `${money(openPayable)} ainda em aberto; as pagas entram no resultado de cada mês` },
    { label: "Compras recebidas", count: plan.purchases.length, detail: "histórico, sem mexer no estoque" },
    { label: "Caixas e bancos", count: plan.finance.accounts.length, detail: plan.finance.accounts.map((account) => account.name).join(", ") },
  ];
  const extra = [
    invoices && {
      label: "Notas fiscais emitidas",
      count: plan.invoices.length || invoices.count,
      detail: `só para consulta; última nº ${invoices.lastNumber} (série ${invoices.series}), a próxima do Nexo será a nº ${invoices.lastNumber + 1}`,
    },
    plan.supplierInvoices.length > 0 && {
      label: "Notas de fornecedores",
      count: plan.supplierInvoices.length,
      detail: "viram compras (sem mexer no estoque); as que já vieram nas compras do Bling não se repetem",
    },
  ].filter((line): line is PlanSummaryLine => Boolean(line));
  return [...lines, ...extra];
}
