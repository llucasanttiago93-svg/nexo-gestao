import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { PageTitle } from "@/components/ui/PageTitle";
import { PurchaseItemsList } from "@/features/purchases/components/PurchaseItemsList";
import { PurchaseProductSearch } from "@/features/purchases/components/PurchaseProductSearch";
import { PurchaseSidePanel } from "@/features/purchases/components/PurchaseSidePanel";
import { usePurchaseForm } from "@/features/purchases/hooks/usePurchaseForm";
import { usePurchaseOptions } from "@/features/purchases/hooks/usePurchaseOptions";

const CARD = "rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5";

export function PurchaseCreate() {
  const options = usePurchaseOptions();
  const form = usePurchaseForm(options.products);

  return (
    <div className="space-y-5">
      <PageTitle title="Nova compra" description="Registre a mercadoria que chegou do fornecedor." />

      {options.isError && (
        <ErrorPanel title="Não foi possível carregar os fornecedores ou os produtos" error={options.error} onRetry={() => void options.refetch()} />
      )}

      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <section className={`${CARD} space-y-4`}>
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
