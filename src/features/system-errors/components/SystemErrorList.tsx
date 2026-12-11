import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { SystemErrorItem } from "@/features/system-errors/components/SystemErrorItem";

import type { SystemErrorsResult } from "@/features/system-errors/system-errors.types";

interface SystemErrorListProps {
  result: SystemErrorsResult;
  isFetching: boolean;
  onPageChange: (page: number) => void;
}

export function SystemErrorList({ result, isFetching, onPageChange }: SystemErrorListProps) {
  if (!result.available) {
    return (
      <EmptyState
        title="Registro de erros ainda não ativado"
        description="Quando estiver ligado, os problemas que acontecerem no sistema aparecem aqui."
      />
    );
  }

  if (result.entries.length === 0) {
    return (
      <EmptyState
        title="Nenhum erro registrado"
        description="Tudo certo por aqui. Se algo der errado no sistema, aparece nesta lista."
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <ul className="divide-y divide-slate-100">
        {result.entries.map((entry) => (
          <SystemErrorItem key={entry.id} entry={entry} />
        ))}
      </ul>

      <Pagination
        itemLabel="erros"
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
