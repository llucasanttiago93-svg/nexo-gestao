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
        <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error instanceof Error ? error.message : "Não foi possível carregar o histórico."}
        </p>
      )}

      {data && <ActivityList result={data} isFetching={isFetching} onPageChange={page.setPage} />}
    </div>
  );
}
