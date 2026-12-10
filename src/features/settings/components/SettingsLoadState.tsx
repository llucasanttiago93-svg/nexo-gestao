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

export function SettingsLoadError() {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-5">
      <h2 className="font-semibold text-red-800">
        Não foi possível carregar as configurações
      </h2>

      <p className="mt-1 text-sm text-red-700">
        Tente atualizar a página ou acessar novamente.
      </p>
    </div>
  );
}
