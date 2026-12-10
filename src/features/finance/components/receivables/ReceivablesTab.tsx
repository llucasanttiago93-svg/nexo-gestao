import { FinanceErrorBanner } from "@/features/finance/components/FinanceErrorBanner";
import { FinanceSectionTitle } from "@/features/finance/components/FinanceSectionTitle";
import { countLabel } from "@/features/finance/finance.format";
import { ReceivableDetails } from "@/features/finance/components/receivables/ReceivableDetails";
import { ReceivableFilters } from "@/features/finance/components/receivables/ReceivableFilters";
import { ReceivableTable } from "@/features/finance/components/receivables/ReceivableTable";

import type { useReceivablesTab } from "@/features/finance/hooks/useReceivablesTab";
import type { FinanceAccount } from "@/features/finance/finance.types";

interface ReceivablesTabProps {
  tab: ReturnType<typeof useReceivablesTab>;
  accounts: FinanceAccount[];
}

export function ReceivablesTab({ tab, accounts }: ReceivablesTabProps) {
  return (
    <div className="space-y-6">
      <FinanceSectionTitle
        title="Contas a receber"
        description="O que seus clientes ainda vão te pagar, com as datas de vencimento."
        aside={<div className="text-sm text-gray-500">{countLabel(tab.receivables.length)}</div>}
      />

      {tab.isError && <FinanceErrorBanner message="Não foi possível carregar as contas a receber." />}

      <ReceivableFilters
        search={tab.filters.search}
        status={tab.filters.status}
        startDate={tab.filters.startDate}
        endDate={tab.filters.endDate}
        onSearchChange={tab.setSearch}
        onStatusChange={tab.setStatus}
        onStartDateChange={tab.setStartDate}
        onEndDateChange={tab.setEndDate}
      />

      <ReceivableTable receivables={tab.receivables} isLoading={tab.isLoading} onSelect={tab.select} />

      {tab.selected && (
        <ReceivableDetails
          receivable={tab.selected}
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
