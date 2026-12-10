import { useQuery } from "@tanstack/react-query";

import { activityKeys } from "@/features/activity/hooks/activity.keys";
import { getActivity } from "@/features/activity/services/activity.service";

import type { GetActivityParams } from "@/features/activity/activity.types";

export function useActivityQuery(params: GetActivityParams) {
  return useQuery({
    queryKey: activityKeys.list(params),
    queryFn: () => getActivity(params),
    placeholderData: (previous) => previous,
  });
}
