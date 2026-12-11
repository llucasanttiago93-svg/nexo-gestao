import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { PageTitle } from "@/components/ui/PageTitle";
import { ActivityAreaFilter } from "@/features/activity/components/ActivityAreaFilter";
import { ActivityList } from "@/features/activity/components/ActivityList";
import { useActivityPage } from "@/features/activity/hooks/useActivityPage";

export function Activity() {
  const page = useActivityPage();
  const { data, isLoading, isError, error, isFetching } = page.query;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <PageTitle title="Histórico" description="Quem criou, alterou ou excluiu cada registro, e quando." />
        <ActivityAreaFilter value={page.tableName} onChange={page.setTableName} />
      </div>

      {isLoading && <div className="h-64 animate-pulse rounded-xl bg-slate-100" />}

      {isError && (
        <ErrorPanel title="Não foi possível carregar o histórico" error={error} onRetry={() => void page.query.refetch()} />
      )}

      {data && <ActivityList result={data} isFetching={isFetching} onPageChange={page.setPage} />}
    </div>
  );
}
