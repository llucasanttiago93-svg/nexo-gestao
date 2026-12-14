import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { PageTitle } from "@/components/ui/PageTitle";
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
        description="O resumo do seu negócio: hoje, agora e este mês (do dia 1 até hoje)."
      />
    </section>
  );
}

export function DashboardLoadError({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <div className="space-y-5 sm:space-y-6">
      <DashboardTitle />

      <ErrorPanel title="Não foi possível carregar o painel" error={error} onRetry={onRetry} />
    </div>
  );
}
