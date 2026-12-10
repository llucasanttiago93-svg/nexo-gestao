/**
 * Leituras compartilhadas pelos relatórios (pagamentos por pedido e custo dos produtos).
 */
import { findInstallmentsByReceivables, findReceivablesByOrders } from "@/features/reports/repositories/report-finance.repository";
import { findProductCosts } from "@/features/reports/repositories/report-products.repository";
import {
  buildPaymentTotals,
  toNumber,
  type OrderPaymentTotals,
} from "@/features/reports/services/reports.calculations";

export async function getOrderPaymentTotals(orderIds: string[]): Promise<Map<string, OrderPaymentTotals>> {
  if (orderIds.length === 0) return new Map();

  const receivables = await findReceivablesByOrders(orderIds);
  if (receivables.length === 0) return new Map();

  const installments = await findInstallmentsByReceivables(receivables.map((receivable) => receivable.id));

  return buildPaymentTotals(receivables, installments);
}

/** Custo atual de cada produto, por id. */
export async function getProductCostMap(productIds: string[]): Promise<Map<string, number>> {
  if (productIds.length === 0) return new Map();

  const products = await findProductCosts(productIds);

  return new Map(products.map((product) => [product.id, toNumber(product.cost_price)]));
}
