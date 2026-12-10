import { PageTitle } from "@/components/ui/PageTitle";
import { getErrorMessage } from "@/utils/errors";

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

export function ProductsLoadError({ error }: { error: unknown }) {
  return (
    <div className="space-y-5 sm:space-y-6">
      <section>
        <PageTitle
          title="Produtos"
          description="Gerencie seu catálogo e acompanhe o estoque."
        />
      </section>

      <section className="rounded-xl border border-red-200 bg-red-50 p-5 sm:p-6">
        <h2 className="text-sm font-semibold text-red-700">
          Não foi possível carregar os produtos
        </h2>

        <p className="mt-1 text-sm leading-6 text-red-600">
          {getErrorMessage(error)}
        </p>
      </section>
    </div>
  );
}
