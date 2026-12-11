import type { GetSystemErrorsParams } from "@/features/system-errors/system-errors.types";

export const systemErrorsKeys = {
  all: ["system-errors"] as const,
  list: (params: GetSystemErrorsParams) => [...systemErrorsKeys.all, "list", params] as const,
};
