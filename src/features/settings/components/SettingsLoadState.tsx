import { ErrorPanel } from "@/components/ui/ErrorPanel";
export function SettingsLoading() {
  return (
    <div className="space-y-6">
      <div>
        <div className="h-7 w-48 animate-pulse rounded bg-gray-200" />
        <div className="mt-2 h-4 w-80 animate-pulse rounded bg-gray-100" />
      </div>

      <div className="h-80 animate-pulse rounded-xl border border-gray-200 bg-white" />
      <div className="h-72 animate-pulse rounded-xl border border-gray-200 bg-white" />
    </div>
  );
}

export function SettingsLoadError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return <ErrorPanel title="Não foi possível carregar as configurações" error={error} onRetry={onRetry} showHomeLink />;
}
