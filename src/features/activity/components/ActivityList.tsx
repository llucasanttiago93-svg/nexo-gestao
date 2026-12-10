import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { ActivityItem } from "@/features/activity/components/ActivityItem";

import type { ActivityResult } from "@/features/activity/activity.types";

interface ActivityListProps {
  result: ActivityResult;
  isFetching: boolean;
  onPageChange: (page: number) => void;
}

export function ActivityList({ result, isFetching, onPageChange }: ActivityListProps) {
  if (!result.available) {
    return (
      <EmptyState
        title="Histórico ainda não ativado"
        description="O registro de alterações começa a funcionar depois que a migração 022 for aplicada no banco."
      />
    );
  }

  if (result.entries.length === 0) {
    return <EmptyState title="Nenhuma alteração registrada" description="As alterações feitas no sistema aparecem aqui." />;
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <ul className="divide-y divide-slate-100">
        {result.entries.map((entry) => (
          <ActivityItem key={entry.id} entry={entry} />
        ))}
      </ul>

      <Pagination
        itemLabel="registros"
        page={result.page}
        totalPages={result.totalPages}
        totalItems={result.total}
        pageSize={result.pageSize}
        isFetching={isFetching}
        onPageChange={onPageChange}
      />
    </div>
  );
}
