import { getErrorMessage } from "@/utils/errors";

export function SupplierEditLoading() {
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

interface SupplierEditErrorProps {
  error: unknown;
  onBack: () => void;
}

export function SupplierEditError({ error, onBack }: SupplierEditErrorProps) {
  return (
    <div className="rounded-xl border border-red-100 bg-red-50 p-6">
      <h2 className="text-base font-semibold text-red-800">
        Não foi possível carregar o fornecedor
      </h2>

      <p className="mt-2 text-sm text-red-700">
        {getErrorMessage(error, "O fornecedor não foi encontrado.")}
      </p>

      <button
        type="button"
        onClick={onBack}
        className="mt-5 inline-flex h-10 items-center rounded-lg bg-[var(--color-primary)] px-4 text-sm font-medium text-white transition hover:opacity-90"
      >
        Voltar para fornecedores
      </button>
    </div>
  );
}
