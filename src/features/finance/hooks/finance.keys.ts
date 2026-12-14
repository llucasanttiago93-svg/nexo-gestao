import type {
  CashMovementListParams,
  FinanceListParams,
} from "@/features/finance/finance.inputs";

export const financeQueryKeys = {
  all: ["finance"] as const,

  accounts: () => [...financeQueryKeys.all, "accounts"] as const,
  accountList: () => [...financeQueryKeys.accounts(), "list"] as const,
  account: (id: string) => [...financeQueryKeys.accounts(), "detail", id] as const,

  categories: () => [...financeQueryKeys.all, "categories"] as const,

  receivables: () => [...financeQueryKeys.all, "receivables"] as const,
  receivableList: (params: FinanceListParams) =>
    [...financeQueryKeys.receivables(), "list", params] as const,
  receivable: (id: string) => [...financeQueryKeys.receivables(), "detail", id] as const,
  orderReceivable: (orderId: string) => [...financeQueryKeys.receivables(), "order", orderId] as const,
  receivableInstallments: (id: string) =>
    [...financeQueryKeys.receivables(), "installments", id] as const,

  payables: () => [...financeQueryKeys.all, "payables"] as const,
  payableList: (params: FinanceListParams) =>
    [...financeQueryKeys.payables(), "list", params] as const,
  payable: (id: string) => [...financeQueryKeys.payables(), "detail", id] as const,
  payableInstallments: (id: string) =>
    [...financeQueryKeys.payables(), "installments", id] as const,

  cashMovements: () => [...financeQueryKeys.all, "cash-movements"] as const,
  cashMovementList: (params: CashMovementListParams) =>
    [...financeQueryKeys.cashMovements(), "list", params] as const,

  customerCredit: (customerId: string) => [...financeQueryKeys.all, "customer-credit", customerId] as const,
  customerBalance: (customerId: string) =>
    [...financeQueryKeys.receivables(), "customer-balance", customerId] as const,

  summary: () => [...financeQueryKeys.all, "summary"] as const,
  cashFlow: (startDate: string, endDate: string) =>
    [...financeQueryKeys.all, "cash-flow", startDate, endDate] as const,
};
