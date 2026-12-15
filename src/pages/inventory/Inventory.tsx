import { ArrowDownUp, Lightbulb, ListChecks } from "lucide-react";
import { Link } from "react-router-dom";

import { PageTitle } from "@/components/ui/PageTitle";
import { Can } from "@/features/permissions/components/Can";
import { ManualMovementModal } from "@/features/inventory/components/stock-overview/ManualMovementModal";
import { StockHistorySection } from "@/features/inventory/components/stock-overview/StockHistorySection";
import { StockSummaryCards } from "@/features/inventory/components/stock-overview/StockSummaryCards";
import { useStockSummaryQuery } from "@/features/inventory/hooks/inventory.hooks";
import { useManualMovement } from "@/features/inventory/hooks/useManualMovement";

const LINK = "inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50";

export function Inventory() {
  const summary = useStockSummaryQuery();
  const movement = useManualMovement();

  return (
    <div className="space-y-5">
      <PageTitle
        title="Estoque"
        description="Quanto você tem, quanto vale e tudo o que entrou e saiu."
        learnMore="Para mudar o estoque, lance uma entrada ou saída aqui ou faça uma contagem."
      />

      <div className="flex flex-wrap gap-2">
        <Can permission="inventory.edit">
          <button type="button" onClick={movement.start} className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700">
            <ArrowDownUp className="h-4 w-4" aria-hidden="true" />
            Lançar entrada ou saída
          </button>
          <Link to="/products/stock-count" className={LINK}>
            <ListChecks className="h-4 w-4" aria-hidden="true" />
            Fazer contagem
          </Link>
        </Can>
        <Can permission="purchases.view">
          <Link to="/purchases/reorder" className={LINK}>
            <Lightbulb className="h-4 w-4" aria-hidden="true" />
            O que comprar
          </Link>
        </Can>
      </div>

      {summary.isLoading && <div className="h-28 animate-pulse rounded-xl bg-white" />}
      {summary.data && <StockSummaryCards summary={summary.data} />}

      <StockHistorySection />
      <ManualMovementModal movement={movement} />
    </div>
  );
}
