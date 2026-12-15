import { resolveNextDueDate, type InstallmentBalance } from "@/features/finance/finance.rules";

import type {
  AccountPayable,
  AccountReceivable,
  PayableInstallment,
  ReceivableInstallment,
} from "@/features/finance/finance.types";

type Numeric = number | string;

interface TitleRowBase {
  id: string;
  user_id: string;
  organization_id: string;
  description: string;
  category_id: string | null;
  total_amount: Numeric;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReceivableRow extends TitleRowBase {
  customer_id: string | null;
  customers?: { name: string } | { name: string }[] | null;
  order_id: string | null;
  status: AccountReceivable["status"];
  accounts_receivable_installments?: InstallmentBalance[] | null;
}

export interface PayableRow extends TitleRowBase {
  status: AccountPayable["status"];
  accounts_payable_installments?: InstallmentBalance[] | null;
}

interface InstallmentRowBase {
  id: string;
  installment_number: number;
  due_date: string;
  amount: Numeric;
  paid_amount: Numeric;
  payment_method: string | null;
  paid_at: string | null;
  financial_account_id: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReceivableInstallmentRow extends InstallmentRowBase {
  receivable_id: string;
  status: ReceivableInstallment["status"];
}

export interface PayableInstallmentRow extends InstallmentRowBase {
  payable_id: string;
  status: PayableInstallment["status"];
}

function mapTitleBase(row: TitleRowBase, installments?: InstallmentBalance[] | null) {
  return {
    id: row.id,
    userId: row.user_id,
    organizationId: row.organization_id,
    description: row.description,
    categoryId: row.category_id,
    totalAmount: Number(row.total_amount),
    notes: row.notes,
    nextDueDate: resolveNextDueDate(Array.isArray(installments) ? installments : []),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapInstallmentBase(row: InstallmentRowBase) {
  return {
    id: row.id,
    installmentNumber: row.installment_number,
    dueDate: row.due_date,
    amount: Number(row.amount),
    paidAmount: Number(row.paid_amount),
    paymentMethod: row.payment_method,
    paidAt: row.paid_at,
    financialAccountId: row.financial_account_id,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapAccountReceivable(row: ReceivableRow): AccountReceivable {
  return {
    ...mapTitleBase(row, row.accounts_receivable_installments),
    customerId: row.customer_id,
    customerName: (Array.isArray(row.customers) ? row.customers[0]?.name : row.customers?.name) ?? null,
    orderId: row.order_id,
    status: row.status,
  };
}

export function mapAccountPayable(row: PayableRow): AccountPayable {
  return {
    ...mapTitleBase(row, row.accounts_payable_installments),
    status: row.status,
  };
}

export function mapReceivableInstallment(row: ReceivableInstallmentRow): ReceivableInstallment {
  return { ...mapInstallmentBase(row), receivableId: row.receivable_id, status: row.status };
}

export function mapPayableInstallment(row: PayableInstallmentRow): PayableInstallment {
  return { ...mapInstallmentBase(row), payableId: row.payable_id, status: row.status };
}
