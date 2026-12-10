import { PageTitle } from "@/components/ui/PageTitle";
import { getErrorMessage } from "@/utils/errors";

export function DashboardLoading() {
  return (
    <div className="space-y-5 sm:space-y-6">
      <section>
        <div className="h-7 w-40 animate-pulse rounded bg-slate-200" />
        <div className="mt-2 h-5 w-72 animate-pulse rounded bg-slate-100" />
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-36 animate-pulse rounded-xl border border-[var(--color-border)] bg-white"
          />
        ))}
      </section>

      <section className="grid grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-2">
        <div className="h-80 animate-pulse rounded-xl border border-[var(--color-border)] bg-white" />
        <div className="h-80 animate-pulse rounded-xl border border-[var(--color-border)] bg-white" />
      </section>
    </div>
  );
}

export function DashboardTitle() {
  return (
    <section>
      <PageTitle
        title="Visão geral"
        description="Acompanhe os principais indicadores do seu negócio."
      />
    </section>
  );
}

export function DashboardLoadError({ error }: { error: unknown }) {
  return (
    <div className="space-y-5 sm:space-y-6">
      <DashboardTitle />

      <section className="rounded-xl border border-red-200 bg-red-50 p-5 sm:p-6">
        <h2 className="text-sm font-semibold text-red-700">
          Não foi possível carregar o Dashboard
        </h2>

        <p className="mt-1 text-sm leading-6 text-red-600">
          {getErrorMessage(error)}
        </p>
      </section>
    </div>
  );
}
