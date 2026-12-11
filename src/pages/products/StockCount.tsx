import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

import { ErrorPanel } from "@/components/ui/ErrorPanel";
import Input from "@/components/ui/Input";
import { PageTitle } from "@/components/ui/PageTitle";
import { ScanToCount } from "@/features/inventory/components/stock-count/ScanToCount";
import { StockCountSummary } from "@/features/inventory/components/stock-count/StockCountSummary";
import { StockCountTable } from "@/features/inventory/components/stock-count/StockCountTable";
import { useStockCount } from "@/features/inventory/hooks/useStockCount";

export function StockCount() {
  const count = useStockCount();

  return (
    <div className="space-y-5">
      <Link to="/products" className="inline-flex items-center gap-1 text-sm text-[var(--color-text-secondary)]">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Produtos
      </Link>
      <PageTitle
        title="Contagem de estoque"
        description="Conte o que tem na loja ou no depósito e digite aqui (ou passe no leitor). No fim, o Nexo acerta as diferenças."
      />

      {count.query.isLoading && <div className="h-64 animate-pulse rounded-xl bg-white" />}
      {count.query.isError && (
        <ErrorPanel title="Não foi possível carregar os produtos" error={count.query.error} onRetry={() => void count.query.refetch()} />
      )}

      {count.query.data && (
        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <ScanToCount onScan={count.scan} message={count.scanMessage} />
            <Input id="count-search" label="Procurar produto" placeholder="Nome ou código" value={count.term} onChange={(event) => count.setTerm(event.target.value)} />
            <StockCountTable products={count.visible} counts={count.counts} onChange={count.setCount} />
          </section>
          <aside>
            <StockCountSummary summary={count.summary} progress={count.progress} result={count.result} onApply={count.apply} onClear={count.clear} />
          </aside>
        </div>
      )}
    </div>
  );
}
