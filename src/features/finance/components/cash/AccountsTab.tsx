import { ArrowLeftRight, Plus } from "lucide-react";

import { Can } from "@/features/permissions/components/Can";
import { usePermissions } from "@/features/permissions/hooks/usePermissions";
import { AccountFormModal } from "@/features/finance/components/cash/AccountFormModal";
import { AccountTransferModal } from "@/features/finance/components/cash/AccountTransferModal";
import { AccountsGrid } from "@/features/finance/components/cash/AccountsGrid";
import { CashMovementFilters } from "@/features/finance/components/cash/CashMovementFilters";
import { CashMovementTable } from "@/features/finance/components/cash/CashMovementTable";
import { SimplePager } from "@/features/finance/components/cash/SimplePager";
import { FinanceErrorBanner } from "@/features/finance/components/FinanceErrorBanner";

import { useAccountForm } from "@/features/finance/hooks/useAccountForm";
import { useAccountTransfer } from "@/features/finance/hooks/useAccountTransfer";

import type { useCashMovementsTab } from "@/features/finance/hooks/useCashMovementsTab";
import type { FinanceAccount } from "@/features/finance/finance.types";

interface AccountsTabProps {
  accounts: FinanceAccount[];
  isAccountsLoading: boolean;
  movements: ReturnType<typeof useCashMovementsTab>;
}

const SECONDARY = "inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50";

export function AccountsTab({ accounts, isAccountsLoading, movements }: AccountsTabProps) {
  const form = useAccountForm();
  const transfer = useAccountTransfer();
  const { can } = usePermissions();
  const activeCount = accounts.filter((account) => account.isActive).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Caixas e bancos</h2>
          <p className="mt-1 text-sm text-gray-500">
            Cada lugar onde fica o seu dinheiro (gaveta do caixa, Itaú, Nubank...), com o saldo e tudo o que entrou e saiu.
          </p>
        </div>
        <Can permission="finance.create">
          <div className="flex flex-wrap gap-2">
            {activeCount >= 2 && (
              <button type="button" onClick={transfer.start} className={SECONDARY}>
                <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
                Transferir
              </button>
            )}
            <button type="button" onClick={form.startCreate} className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Nova conta
            </button>
          </div>
        </Can>
      </div>

      <AccountsGrid accounts={accounts} isLoading={isAccountsLoading} variant="detailed" onEdit={can("finance.create") ? form.startEdit : undefined} />
      <AccountFormModal form={form} />
      <AccountTransferModal transfer={transfer} accounts={accounts} />

      <section className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Movimentações</h3>
          <p className="mt-1 text-sm text-gray-500">
            Entradas e saídas realizadas nas contas financeiras.
          </p>
        </div>

        {movements.isError && (
          <FinanceErrorBanner message="Não foi possível carregar as movimentações financeiras." />
        )}

        <CashMovementFilters
          accounts={accounts}
          type={movements.filters.type}
          accountId={movements.filters.accountId}
          startDate={movements.filters.startDate}
          endDate={movements.filters.endDate}
          onTypeChange={movements.setType}
          onAccountChange={movements.setAccountId}
          onStartDateChange={movements.setStartDate}
          onEndDateChange={movements.setEndDate}
        />

        <CashMovementTable
          movements={movements.movements}
          accounts={accounts}
          isLoading={movements.isLoading}
        />

        {!movements.isLoading && movements.totalPages > 1 && (
          <SimplePager
            page={movements.page}
            totalPages={movements.totalPages}
            onPageChange={movements.setPage}
          />
        )}
      </section>
    </div>
  );
}
