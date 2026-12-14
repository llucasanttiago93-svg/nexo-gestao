import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { PageTitle } from "@/components/ui/PageTitle";
export function ProductsLoading() {
  return (
    <div className="space-y-5 sm:space-y-6">
      <section>
        <div className="h-7 w-32 animate-pulse rounded bg-slate-100" />
        <div className="mt-2 h-5 w-72 max-w-full animate-pulse rounded bg-slate-100" />
      </section>

      <section className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-sm">
        <div className="border-b border-[var(--color-border)] p-3 sm:p-4">
          <div className="h-11 w-full animate-pulse rounded-lg bg-slate-100 sm:max-w-md" />
        </div>

        <div className="space-y-4 p-4 sm:p-6">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-12 w-full animate-pulse rounded bg-slate-100" />
          ))}
        </div>
      </section>
    </div>
  );
}

export function ProductsLoadError({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <div className="space-y-5 sm:space-y-6">
      <section>
        <PageTitle
          title="Produtos"
          description="O que você vende: preço, estoque e dados para a nota fiscal."
        />
      </section>

      <ErrorPanel title="Não foi possível carregar os produtos" error={error} onRetry={onRetry} showHomeLink />
    </div>
  );
}
