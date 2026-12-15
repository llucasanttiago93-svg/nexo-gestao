import {
  toBillPayload,
  toOrderPayload,
  toPersonPayload,
  toProductDetailsPayload,
  toCustomerDetailsPayload,
  toFiscalDocumentPayload,
  toSupplierInvoicePayload,
  toProductPayload,
  toPurchasePayload,
} from "@/features/bling-import/repositories/bling-import.mapper";
import {
  callBlingFinanceSetup,
  callBlingImport,
  callBlingInvoiceNumbering,
  type BlingImportFunction,
} from "@/features/bling-import/repositories/bling-import.repository";

import type {
  ImportPlan,
  ImportProgress,
  ImportResult,
  ImportStepKey,
} from "@/features/bling-import/bling-import.types";

interface Step {
  key: ImportStepKey;
  fn: BlingImportFunction;
  rows: unknown[];
  batch: number;
}

/** A ordem importa: produtos e clientes antes das vendas; caixas antes das contas; vendas antes do fiado. */
function buildSteps(plan: ImportPlan): Step[] {
  return [
    { key: "products", fn: "bling_import_products", rows: plan.products.map(toProductPayload), batch: 100 },
    { key: "customers", fn: "bling_import_customers", rows: plan.customers.map(toPersonPayload), batch: 400 },
    { key: "suppliers", fn: "bling_import_suppliers", rows: plan.suppliers.map(toPersonPayload), batch: 200 },
    { key: "orders", fn: "bling_import_orders", rows: plan.orders.map(toOrderPayload), batch: 150 },
    { key: "receivables", fn: "bling_import_receivables", rows: plan.receivables.map(toBillPayload), batch: 200 },
    { key: "payables", fn: "bling_import_payables", rows: plan.payables.map(toBillPayload), batch: 200 },
    { key: "purchases", fn: "bling_import_purchases", rows: plan.purchases.map(toPurchasePayload), batch: 50 },
    // Depois das compras do Bling (para não repetir) e das vendas (para ligar a nota ao pedido).
    { key: "supplierInvoices", fn: "bling_import_supplier_invoices", rows: plan.supplierInvoices.map(toSupplierInvoicePayload), batch: 20 },
    { key: "fiscalDocuments", fn: "bling_import_fiscal_documents", rows: plan.invoices.map(toFiscalDocumentPayload), batch: 25 },
  ];
}

async function runStep(step: Step, onProgress: (progress: ImportProgress) => void): Promise<number> {
  let added = 0;
  onProgress({ step: step.key, done: 0, total: step.rows.length });
  for (let start = 0; start < step.rows.length; start += step.batch) {
    added += await callBlingImport(step.fn, step.rows.slice(start, start + step.batch));
    onProgress({ step: step.key, done: Math.min(start + step.batch, step.rows.length), total: step.rows.length });
  }
  return added;
}

/**
 * Grava tudo, em lotes. Pode rodar de novo sem duplicar: o que já entrou é pulado
 * (útil se a internet cair no meio). Devolve quantos registros novos entraram em cada parte.
 */
export async function runBlingImport(plan: ImportPlan, onProgress: (progress: ImportProgress) => void): Promise<ImportResult> {
  const result: ImportResult = { products: 0, customers: 0, suppliers: 0, finance: 0, orders: 0, receivables: 0, payables: 0, purchases: 0,
    invoices: 0, fiscalDocuments: 0, supplierInvoices: 0 };
  const steps = buildSteps(plan);

  for (const step of steps.slice(0, 3)) result[step.key] = await runStep(step, onProgress);
  const details = plan.products.map(toProductDetailsPayload);
  await runStep({ key: "products", fn: "bling_import_product_details", rows: details, batch: 200 }, () => undefined);
  const customerDetails = plan.customers.map(toCustomerDetailsPayload);
  await runStep({ key: "customers", fn: "bling_import_customer_details", rows: customerDetails, batch: 400 }, () => undefined);

  onProgress({ step: "finance", done: 0, total: 1 });
  result.finance = await callBlingFinanceSetup(plan.finance);
  onProgress({ step: "finance", done: 1, total: 1 });

  for (const step of steps.slice(3)) result[step.key] = await runStep(step, onProgress);

  if (plan.invoiceNumbering) {
    onProgress({ step: "invoices", done: 0, total: 1 });
    result.invoices = await callBlingInvoiceNumbering(plan.invoiceNumbering);
    onProgress({ step: "invoices", done: 1, total: 1 });
  }
  return result;
}
