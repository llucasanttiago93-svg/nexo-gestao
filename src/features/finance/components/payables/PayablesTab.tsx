import { FinanceErrorBanner } from "@/features/finance/components/FinanceErrorBanner";
import { FinanceSectionTitle } from "@/features/finance/components/FinanceSectionTitle";
import { countLabel } from "@/features/finance/finance.format";
import { PayableDetails } from "@/features/finance/components/payables/PayableDetails";
import { PayableFilters } from "@/features/finance/components/payables/PayableFilters";
import { PayableForm } from "@/features/finance/components/payables/payable-form/PayableForm";
import { PayableTable } from "@/features/finance/components/payables/PayableTable";

import type { usePayablesTab } from "@/features/finance/hooks/usePayablesTab";
import type {
  FinanceAccount,
  FinanceCategory,
} from "@/features/finance/finance.types";
import { Can } from "@/features/permissions/components/Can";

interface PayablesTabProps {
  tab: ReturnType<typeof usePayablesTab>;
  accounts: FinanceAccount[];
  categories: FinanceCategory[];
}

export function PayablesTab({ tab, accounts, categories }: PayablesTabProps) {
  return (
    <div className="space-y-6">
      <FinanceSectionTitle
        title="Contas a pagar"
        description="O que sua empresa precisa pagar: despesas, fornecedores e parcelas."
        aside={
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
            <div className="text-sm text-gray-500">{countLabel(tab.payables.length)}</div>
            <Can permission="finance.create">
              <button
                type="button"
                onClick={tab.openForm}
                className="inline-flex items-center justify-center rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-gray-800"
              >
                + Nova conta
              </button>
            </Can>
          </div>
        }
      />

      {tab.isError && <FinanceErrorBanner message="Não foi possível carregar as contas a pagar." />}

      <PayableFilters
        search={tab.filters.search}
        status={tab.filters.status}
        startDate={tab.filters.startDate}
        endDate={tab.filters.endDate}
        onSearchChange={tab.setSearch}
        onStatusChange={tab.setStatus}
        onStartDateChange={tab.setStartDate}
        onEndDateChange={tab.setEndDate}
      />

      <PayableTable payables={tab.payables} isLoading={tab.isLoading} onSelect={tab.select} />

      {tab.isFormOpen && (
        <PayableForm
          categories={categories}
          isSubmitting={tab.isCreating}
          onClose={tab.closeForm}
          onSubmit={tab.create}
        />
      )}

      {tab.selected && (
        <PayableDetails
          payable={tab.selected}
          installments={tab.installments}
          accounts={accounts}
          isLoading={tab.isInstallmentsLoading}
          isPaying={tab.isPaying}
          onClose={tab.closeDetails}
          onPay={(installment, accountId, amount) => tab.pay(installment.id, accountId, amount)}
        />
      )}
    </div>
  );
}
