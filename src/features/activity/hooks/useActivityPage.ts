import { useState } from "react";

import { useActivityQuery } from "@/features/activity/hooks/activity.queries";

/** Filtro por área e página do histórico. */
export function useActivityPage() {
  const [tableName, setTableNameState] = useState("");
  const [page, setPage] = useState(1);
  const query = useActivityQuery({ page, tableName: tableName || undefined });

  return {
    query,
    tableName,
    page,
    setPage,
    setTableName: (value: string) => {
      setTableNameState(value);
      setPage(1);
    },
  };
}
