import type {
  CashMovement,
  FinanceAccount,
  FinanceCategory,
} from "@/features/finance/finance.types";

type Numeric = number | string;

export interface FinanceAccountRow {
  id: string;
  user_id: string;
  organization_id: string;
  name: string;
  type: FinanceAccount["type"];
  bank_name: string | null;
  account_number: string | null;
  initial_balance: Numeric;
  current_balance: Numeric;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface FinanceCategoryRow {
  id: string;
  user_id: string;
  organization_id: string;
  name: string;
  type: FinanceCategory["type"];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CashMovementRow {
  id: string;
  user_id: string;
  organization_id: string;
  financial_account_id: string;
  type: CashMovement["type"];
  description: string;
  amount: Numeric;
  movement_date: string;
  category_id: string | null;
  order_id: string | null;
  receivable_installment_id: string | null;
  payable_installment_id: string | null;
  transfer_id: string | null;
  status: CashMovement["status"];
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export function mapFinanceAccount(row: FinanceAccountRow): FinanceAccount {
  return {
    id: row.id,
    userId: row.user_id,
    organizationId: row.organization_id,
    name: row.name,
    type: row.type,
    bankName: row.bank_name,
    accountNumber: row.account_number,
    initialBalance: Number(row.initial_balance),
    currentBalance: Number(row.current_balance),
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapFinanceCategory(row: FinanceCategoryRow): FinanceCategory {
  return {
    id: row.id,
    userId: row.user_id,
    organizationId: row.organization_id,
    name: row.name,
    type: row.type,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapCashMovement(row: CashMovementRow): CashMovement {
  return {
    id: row.id,
    userId: row.user_id,
    organizationId: row.organization_id,
    financialAccountId: row.financial_account_id,
    type: row.type,
    description: row.description,
    amount: Number(row.amount),
    movementDate: row.movement_date,
    categoryId: row.category_id,
    orderId: row.order_id,
    receivableInstallmentId: row.receivable_installment_id,
    payableInstallmentId: row.payable_installment_id,
    transferId: row.transfer_id,
    status: row.status,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
