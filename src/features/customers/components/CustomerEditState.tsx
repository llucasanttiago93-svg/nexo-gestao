import { ErrorPanel } from "@/components/ui/ErrorPanel";
export function CustomerEditLoading() {
  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="h-8 w-56 animate-pulse rounded-lg bg-slate-200" />

      <div className="space-y-5">
        <div className="h-72 animate-pulse rounded-xl bg-slate-100" />
        <div className="h-64 animate-pulse rounded-xl bg-slate-100" />
        <div className="h-40 animate-pulse rounded-xl bg-slate-100" />
      </div>
    </div>
  );
}

interface CustomerEditErrorProps {
  error: unknown;
  onBack: () => void;
  onRetry?: () => void;
}

export function CustomerEditError({ error, onBack, onRetry }: CustomerEditErrorProps) {
  return (
    <div className="space-y-3">
      <ErrorPanel title="Não foi possível carregar o cliente" error={error ?? new Error("O cliente não foi encontrado.")} onRetry={onRetry} />
      <button type="button" onClick={onBack} className="text-sm font-medium text-[var(--color-primary)]">
        Voltar para clientes
      </button>
    </div>
  );
}
