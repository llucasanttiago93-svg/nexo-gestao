import { getCurrentUserId } from "@/features/auth/services/current-user.service";
import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import {
  findSystemErrorsPage,
  insertSystemError,
} from "@/features/system-errors/repositories/system-errors.repository";
import { getMemberNames } from "@/features/users/services/users.service";
import { buildPagination, resolvePageWindow } from "@/utils/pagination";

import type { ErrorReport } from "@/lib/error-reporting";
import type { GetSystemErrorsParams, SystemErrorsResult } from "@/features/system-errors/system-errors.types";

const PAGE_SIZE = 20;

/** Guarda o erro para o responsável pelo sistema. Sem ninguém logado o banco recusa: nem tenta. */
export async function saveErrorReport(report: ErrorReport): Promise<void> {
  const userId = await getCurrentUserId().catch(() => null);
  if (!userId) return;
  await insertSystemError(report);
}

/** Erros da empresa atual, com o nome de quem estava usando o sistema. */
export async function getSystemErrors(params: GetSystemErrorsParams = {}): Promise<SystemErrorsResult> {
  const window = resolvePageWindow(params.page, params.pageSize, PAGE_SIZE);
  const page = await findSystemErrorsPage(await getCurrentOrganizationId(), window);

  if (!page) {
    return { entries: [], available: false, ...buildPagination(0, window) };
  }

  const userIds = [...new Set(page.rows.map((row) => row.userId).filter((id): id is string => Boolean(id)))];
  const names = await getMemberNames(userIds);

  return {
    entries: page.rows.map(({ userId, ...row }) => ({ ...row, userName: userId ? (names.get(userId) ?? null) : null })),
    available: true,
    ...buildPagination(page.total, window),
  };
}
