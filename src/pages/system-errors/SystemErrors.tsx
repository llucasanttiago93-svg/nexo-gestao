import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { PageTitle } from "@/components/ui/PageTitle";
import { SystemErrorList } from "@/features/system-errors/components/SystemErrorList";
import { useSystemErrorsPage } from "@/features/system-errors/hooks/useSystemErrorsPage";

export function SystemErrors() {
  const { query, setPage } = useSystemErrorsPage();
  const { data, isLoading, isError, error, isFetching, refetch } = query;

  return (
    <div className="space-y-6">
      <PageTitle
        title="Erros do sistema"
        description="Problemas que aconteceram enquanto a equipe usava o sistema. Quem usa vê só um aviso simples; aqui fica o registro completo."
      />

      {isLoading && <div className="h-64 animate-pulse rounded-xl bg-slate-100" />}

      {isError && (
        <ErrorPanel title="Não foi possível carregar os erros" error={error} onRetry={() => void refetch()} />
      )}

      {data && <SystemErrorList result={data} isFetching={isFetching} onPageChange={setPage} />}
    </div>
  );
}
