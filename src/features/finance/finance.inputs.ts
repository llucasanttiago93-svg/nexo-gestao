import type {
  CashMovementType,
  FinanceAccountType,
} from "@/features/finance/finance.types";

// =====================================================
// PAGAMENTO
// =====================================================

export interface PayInstallmentInput {
  installmentId: string;
  financialAccountId: string;
  amount: number;
}

// =====================================================
// CRIAR CONTA A RECEBER A PARTIR DE PEDIDO
// =====================================================

export interface CreateReceivableFromOrderInput {
  orderId: string;
  dueDate?: string;
  paymentMethod?: string | null;
}

// =====================================================
// CRIAR CONTA A PAGAR
// =====================================================

export interface CreatePayableInput {
  description: string;
  amount: number;
  dueDate: string;
  installments: number;
  categoryId?: string | null;
  notes?: string | null;
}

// =====================================================
// PARÂMETROS DE LISTAGEM E CADASTRO
// =====================================================

export interface FinanceListParams {
  search?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  pageSize?: number;
}

export interface CashMovementListParams {
  type?: CashMovementType;
  accountId?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  pageSize?: number;
}

export interface FinancePage {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface CreateFinanceAccountInput {
  name: string;
  type: FinanceAccountType;
  bankName?: string | null;
  accountNumber?: string | null;
  initialBalance?: number;
}

export interface UpdateFinanceAccountInput {
  name: string;
  type: FinanceAccountType;
  bankName?: string | null;
  accountNumber?: string | null;
  isActive?: boolean;
}

export interface TransferFinanceAccountInput {
  sourceAccountId: string;
  destinationAccountId: string;
  amount: number;
  description?: string;
}
