import { Link, useSearchParams } from "react-router-dom";

import { Can } from "@/features/permissions/components/Can";

import { AccountsTab } from "@/features/finance/components/cash/AccountsTab";
import { FinanceTabs } from "@/features/finance/components/FinanceTabs";
import { FinanceOverviewTab } from "@/features/finance/components/overview/FinanceOverviewTab";
import { PayablesTab } from "@/features/finance/components/payables/PayablesTab";
import { ReceivablesTab } from "@/features/finance/components/receivables/ReceivablesTab";
import { useCashMovementsTab } from "@/features/finance/hooks/useCashMovementsTab";
import { useFinanceOverview } from "@/features/finance/hooks/useFinanceOverview";
import { usePayablesTab } from "@/features/finance/hooks/usePayablesTab";
import { useReceivablesTab } from "@/features/finance/hooks/useReceivablesTab";

import { FINANCE_TABS, type FinanceTab } from "@/features/finance/finance.constants";

export function Finance() {
  // A aba fica no endereço (?tab=payable) para os avisos da Visão geral abrirem direto nela.
  const [params, setParams] = useSearchParams();
  const requested = params.get("tab");
  const activeTab: FinanceTab = FINANCE_TABS.find((tab) => tab.id === requested)?.id ?? "overview";
  const setActiveTab = (tab: FinanceTab) => setParams(tab === "overview" ? {} : { tab }, { replace: true });

  // Os estados de todas as abas ficam aqui para os filtros não se perderem ao trocar de aba.
  const overview = useFinanceOverview();
  const receivables = useReceivablesTab();
  const payables = usePayablesTab();
  const movements = useCashMovementsTab();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Financeiro</h1>
          <p className="mt-1 text-sm text-gray-500">
            Controle seu caixa, contas a receber, contas a pagar e contas financeiras.
          </p>
        </div>
        <Can permission="finance.create">
          <Link
            to="/finance/reconciliation"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            Conferir extrato do banco
          </Link>
        </Can>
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
