import { useQuery } from "@tanstack/react-query";

import { systemErrorsKeys } from "@/features/system-errors/hooks/system-errors.keys";
import { getSystemErrors } from "@/features/system-errors/services/system-errors.service";

import type { GetSystemErrorsParams } from "@/features/system-errors/system-errors.types";

export function useSystemErrorsQuery(params: GetSystemErrorsParams) {
  return useQuery({
    queryKey: systemErrorsKeys.list(params),
    queryFn: () => getSystemErrors(params),
    placeholderData: (previous) => previous,
  });
}
