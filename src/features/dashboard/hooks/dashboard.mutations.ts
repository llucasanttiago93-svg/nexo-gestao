import { useMutation, useQueryClient } from "@tanstack/react-query";

import { dashboardQueryKeys } from "@/features/dashboard/hooks/dashboard.queries";
import { updateMonthlyGoal } from "@/features/dashboard/services/dashboard-insights.service";

export function useSaveMonthlyGoalMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateMonthlyGoal,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: dashboardQueryKeys.all }),
  });
}
