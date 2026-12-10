import { AccountsGrid } from "@/features/finance/components/cash/AccountsGrid";
import { CashMovementFilters } from "@/features/finance/components/cash/CashMovementFilters";
import { CashMovementTable } from "@/features/finance/components/cash/CashMovementTable";
import { SimplePager } from "@/features/finance/components/cash/SimplePager";
import { FinanceErrorBanner } from "@/features/finance/components/FinanceErrorBanner";

import type { useCashMovementsTab } from "@/features/finance/hooks/useCashMovementsTab";
import type { FinanceAccount } from "@/features/finance/finance.types";

interface AccountsTabProps {
  accounts: FinanceAccount[];
  isAccountsLoading: boolean;
  movements: ReturnType<typeof useCashMovementsTab>;
}

export function AccountsTab({ accounts, isAccountsLoading, movements }: AccountsTabProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Caixas e bancos</h2>
        <p className="mt-1 text-sm text-gray-500">
          Acompanhe seus saldos e todas as movimentações financeiras.
        </p>
      </div>

      <AccountsGrid accounts={accounts} isLoading={isAccountsLoading} variant="detailed" />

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
