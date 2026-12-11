import type { PaginatedResult } from "@/utils/pagination";

/** Um erro registrado (tabela app_errors, migração 028). */
export interface SystemErrorEntry {
  id: number;
  userName: string | null;
  screen: string | null;
  action: string | null;
  message: string;
  technicalDetail: string | null;
  createdAt: string;
}

export interface GetSystemErrorsParams {
  page?: number;
  pageSize?: number;
}

export interface SystemErrorsResult extends PaginatedResult {
  entries: SystemErrorEntry[];
  /** `false` quando o banco ainda não tem o registro de erros (migração 028). */
  available: boolean;
}
