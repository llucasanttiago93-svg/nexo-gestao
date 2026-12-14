import type { CsvCell } from "@/utils/csv";
import type {
  CustomerSalesReport,
  ProductSalesReport,
  ReportFilters,
  ReportSummary,
} from "@/features/reports/reports.types";

export interface ReportExportData {
  filters: ReportFilters;
  summary?: ReportSummary;
  products: ProductSalesReport[];
  customers: CustomerSalesReport[];
}

const round = (value: number) => Math.round(value * 100) / 100;

function summaryRows(summary: ReportSummary | undefined): CsvCell[][] {
  if (!summary) return [];

  return [
    ["Resumo"],
    ["Faturamento", round(summary.revenue)],
    ["Recebido", round(summary.received)],
    ["A receber", round(summary.receivable)],
    ["Despesas", round(summary.expenses)],
    ["Despesas pagas", round(summary.paidExpenses)],
    ["A pagar", round(summary.payable)],
    ["Resultado", round(summary.result)],
    [],
  ];
}

/** Linhas da planilha exportada: resumo, vendas por produto e por cliente. */
export function buildReportExportRows(data: ReportExportData): CsvCell[][] {
  return [
    ["Relatório Nexo Gestão", `${data.filters.startDate} até ${data.filters.endDate}`],
    [],
    ...summaryRows(data.summary),
    ["Vendas por produto"],
    ["Produto", "SKU", "Quantidade", "Faturamento", "Custo", "Lucro bruto", "Margem (%)", "Curva ABC"],
    ...data.products.map((item) => [
      item.productName,
      item.sku,
      item.quantity,
      round(item.revenue),
      round(item.cost),
      round(item.grossProfit),
      round(item.margin),
      item.abcClass,
    ]),
    [],
    ["Vendas por cliente"],
    ["Cliente", "Pedidos", "Faturamento"],
    ...data.customers.map((item) => [item.customerName, item.orders, round(item.revenue)]),
  ];
}

export function buildReportFileName(filters: ReportFilters): string {
  return `relatorio-${filters.startDate}-a-${filters.endDate}.csv`;
}
