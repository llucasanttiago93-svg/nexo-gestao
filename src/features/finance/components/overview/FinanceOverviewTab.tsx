import { Landmark } from "lucide-react";

import { AccountsGrid } from "@/features/finance/components/cash/AccountsGrid";
import { CashFlowChart } from "@/features/finance/components/cash/CashFlowChart";
import { FinanceErrorBanner } from "@/features/finance/components/FinanceErrorBanner";
import { FinanceCategoriesSection } from "@/features/finance/components/overview/FinanceCategoriesSection";
import { FinanceSummaryCards } from "@/features/finance/components/overview/FinanceSummaryCards";

import type { useFinanceOverview } from "@/features/finance/hooks/useFinanceOverview";

type FinanceOverview = ReturnType<typeof useFinanceOverview>;

export function FinanceOverviewTab({ overview }: { overview: FinanceOverview }) {
  return (
    <div className="space-y-6">
      {overview.isSummaryError && (
        <FinanceErrorBanner message="Não foi possível carregar os dados financeiros." />
      )}

      <FinanceSummaryCards summary={overview.summary} isLoading={overview.isLoading} />

      <CashFlowChart data={overview.cashFlow} isLoading={overview.isCashFlowLoading} />

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Caixas e bancos</h2>
            <p className="text-sm text-gray-500">Contas financeiras e seus saldos atuais.</p>
          </div>

          <Landmark className="h-5 w-5 text-gray-400" />
        </div>

        <AccountsGrid
          accounts={overview.accounts}
          isLoading={overview.isAccountsLoading}
          variant="compact"
        />
      </section>

      <FinanceCategoriesSection categories={overview.categories} />
    </div>
  );
}
