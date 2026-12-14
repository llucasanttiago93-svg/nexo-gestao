import { useLocation } from "react-router-dom";

import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { PageTitle } from "@/components/ui/PageTitle";
import { PurchaseItemsList } from "@/features/purchases/components/PurchaseItemsList";
import { PurchaseProductSearch } from "@/features/purchases/components/PurchaseProductSearch";
import { PurchaseXmlButton } from "@/features/purchases/components/xml/PurchaseXmlButton";
import { PurchaseSidePanel } from "@/features/purchases/components/PurchaseSidePanel";
import { usePurchaseForm } from "@/features/purchases/hooks/usePurchaseForm";
import { usePurchaseOptions } from "@/features/purchases/hooks/usePurchaseOptions";

import type { PurchaseDraftItem } from "@/features/purchases/purchases.types";

/** Itens vindos da tela "O que comprar" (sugestão de compra). */
function readSuggestedItems(state: unknown): PurchaseDraftItem[] {
  const items = (state as { items?: unknown } | null)?.items;
  return Array.isArray(items) ? (items as PurchaseDraftItem[]) : [];
}

const CARD = "rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5";

export function PurchaseCreate() {
  const options = usePurchaseOptions();
  const location = useLocation();
  const form = usePurchaseForm(options.products, readSuggestedItems(location.state));

  return (
    <div className="space-y-5">
      <PageTitle title="Nova compra" description="Registre a mercadoria que chegou do fornecedor." />

      {options.isError && (
        <ErrorPanel title="Não foi possível carregar os fornecedores ou os produtos" error={options.error} onRetry={() => void options.refetch()} />
      )}

      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <section className={`${CARD} space-y-4`}>
          <PurchaseXmlButton form={form} products={options.products} suppliers={options.suppliers} />
          <PurchaseProductSearch
            term={form.term}
            results={form.results}
            onTermChange={form.setTerm}
            onPick={form.addProduct}
          />
          <PurchaseItemsList form={form} />
        </section>

        <aside className={`${CARD} lg:sticky lg:top-4 lg:self-start`}>
          <PurchaseSidePanel form={form} suppliers={options.suppliers} />
        </aside>
      </div>
    </div>
  );
}
