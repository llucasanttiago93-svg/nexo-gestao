import type { FinanceAccountType } from "@/features/finance/finance.types";

export const ACCOUNT_TYPE_LABELS: Record<FinanceAccountType, string> = {
  bank: "Banco",
  cash: "Caixa",
  digital_account: "Conta digital",
  credit_card: "Cartão de crédito",
};

export type FinanceTab = "overview" | "receivable" | "payable" | "accounts";

export const FINANCE_TABS: Array<{ id: FinanceTab; label: string }> = [
  { id: "overview", label: "Visão geral" },
  { id: "receivable", label: "A receber" },
  { id: "payable", label: "A pagar" },
  { id: "accounts", label: "Caixas e bancos" },
];
