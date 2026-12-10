import type { GetActivityParams } from "@/features/activity/activity.types";

export const activityKeys = {
  all: ["activity"] as const,
  list: (params: GetActivityParams) => [...activityKeys.all, "list", params] as const,
};
