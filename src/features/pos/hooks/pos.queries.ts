import { useQuery } from "@tanstack/react-query";

import { posQueryKeys } from "@/features/pos/hooks/pos.keys";
import { getMyOpenSession, getRecentSessions, getSessionDetails } from "@/features/pos/services/pos-session.service";

import type { PosSession } from "@/features/pos/pos.types";

export function useOpenSessionQuery() {
  return useQuery({ queryKey: posQueryKeys.openSession(), queryFn: getMyOpenSession });
}

export function useSessionDetailsQuery(session: PosSession | null | undefined) {
  return useQuery({
    queryKey: posQueryKeys.details(session?.id ?? ""),
    queryFn: () => getSessionDetails(session as PosSession),
    enabled: Boolean(session),
  });
}

export function useRecentSessionsQuery(enabled: boolean) {
  return useQuery({ queryKey: posQueryKeys.recent(), queryFn: getRecentSessions, enabled });
}
