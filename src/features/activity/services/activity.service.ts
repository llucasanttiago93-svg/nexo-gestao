import { findActivityPage } from "@/features/activity/repositories/activity.repository";
import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { getMemberNames } from "@/features/users/services/users.service";
import { buildPagination, resolvePageWindow } from "@/utils/pagination";

import type { ActivityResult, GetActivityParams } from "@/features/activity/activity.types";

const PAGE_SIZE = 20;

/** Histórico da empresa atual, com o nome de quem fez cada alteração. */
export async function getActivity(params: GetActivityParams = {}): Promise<ActivityResult> {
  const window = resolvePageWindow(params.page, params.pageSize, PAGE_SIZE);
  const page = await findActivityPage(await getCurrentOrganizationId(), window, params.tableName);

  if (!page) {
    return { entries: [], available: false, ...buildPagination(0, window) };
  }

  const userIds = [...new Set(page.rows.map((row) => row.userId).filter((id): id is string => Boolean(id)))];
  const names = await getMemberNames(userIds);

  return {
    entries: page.rows.map((row) => ({ ...row, userName: row.userId ? (names.get(row.userId) ?? null) : null })),
    available: true,
    ...buildPagination(page.total, window),
  };
}
