import { useState } from "react";

import { AccountsTab } from "@/features/finance/components/cash/AccountsTab";
import { FinanceTabs } from "@/features/finance/components/FinanceTabs";
import { FinanceOverviewTab } from "@/features/finance/components/overview/FinanceOverviewTab";
import { PayablesTab } from "@/features/finance/components/payables/PayablesTab";
import { ReceivablesTab } from "@/features/finance/components/receivables/ReceivablesTab";
import { useCashMovementsTab } from "@/features/finance/hooks/useCashMovementsTab";
import { useFinanceOverview } from "@/features/finance/hooks/useFinanceOverview";
import { usePayablesTab } from "@/features/finance/hooks/usePayablesTab";
import { useReceivablesTab } from "@/features/finance/hooks/useReceivablesTab";

import type { FinanceTab } from "@/features/finance/finance.constants";

export function Finance() {
  const [activeTab, setActiveTab] = useState<FinanceTab>("overview");

  // Os estados de todas as abas ficam aqui para os filtros não se perderem ao trocar de aba.
  const overview = useFinanceOverview();
  const receivables = useReceivablesTab();
  const payables = usePayablesTab();
  const movements = useCashMovementsTab();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Financeiro</h1>
        <p className="mt-1 text-sm text-gray-500">
          Controle seu caixa, contas a receber, contas a pagar e contas financeiras.
        </p>
      </div>

      <FinanceTabs active={activeTab} onChange={setActiveTab} />

      {activeTab === "overview" && <FinanceOverviewTab overview={overview} />}

      {activeTab === "receivable" && (
        <ReceivablesTab tab={receivables} accounts={overview.accounts} />
      )}

      {activeTab === "payable" && (
        <PayablesTab tab={payables} accounts={overview.accounts} categories={overview.categories} />
      )}

      {activeTab === "accounts" && (
        <AccountsTab
          accounts={overview.accounts}
          isAccountsLoading={overview.isAccountsLoading}
          movements={movements}
        />
      )}
    </div>
  );
}
