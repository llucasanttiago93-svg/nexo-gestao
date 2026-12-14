import { supabase } from "@/lib/supabase";
import { throwIfError } from "@/lib/database-error";
import { SystemError } from "@/utils/errors";

import type { PosMovementType, PosPayment, PosSession, PosSessionMovement, PosSessionSale } from "@/features/pos/pos.types";

type Numeric = number | string | null;

interface SessionRow {
  id: string;
  opened_at: string;
  opening_amount: Numeric;
  status: "open" | "closed";
  closed_at: string | null;
  expected_cash: Numeric;
  counted_cash: Numeric;
}

interface MovementRow {
  id: string;
  type: PosMovementType;
  amount: Numeric;
  reason: string | null;
  created_at: string;
}

interface SaleRow {
  id: string;
  order_number: number;
  total: Numeric;
  status: string;
  created_at: string;
  order_payments: { method: PosPayment["method"]; amount: Numeric }[] | null;
}

const SESSION_SELECT = "id, opened_at, opening_amount, status, closed_at, expected_cash, counted_cash";
const toNumber = (value: Numeric) => Number(value ?? 0);
const toOptional = (value: Numeric) => (value === null ? null : Number(value));

function mapSession(row: SessionRow): PosSession {
  return {
    id: row.id,
    openedAt: row.opened_at,
    openingAmount: toNumber(row.opening_amount),
    status: row.status,
    closedAt: row.closed_at,
    expectedCash: toOptional(row.expected_cash),
    countedCash: toOptional(row.counted_cash),
  };
}

/** Sem a migração 036 o caixa não existe: mensagem simples, detalhe para o responsável. */
function throwSessionError(error: { code?: string; message: string } | null, message: string) {
  if (error?.code === "42P01" || error?.code === "PGRST202" || error?.code === "PGRST205") {
    throw new SystemError("O caixa ainda não está pronto nesta conta", `${error.code}: ${error.message} (migração 036).`);
  }
  throwIfError(error, message);
}

export async function findOpenSession(organizationId: string, userId: string): Promise<PosSession | null> {
  const { data, error } = await supabase
    .from("pos_sessions")
    .select(SESSION_SELECT)
    .eq("organization_id", organizationId)
    .eq("opened_by", userId)
    .eq("status", "open")
    .maybeSingle();

  throwSessionError(error, "Não foi possível conferir o caixa");
  return data ? mapSession(data as SessionRow) : null;
}

export async function findRecentSessions(organizationId: string, limit: number): Promise<PosSession[]> {
  const { data, error } = await supabase
    .from("pos_sessions")
    .select(SESSION_SELECT)
    .eq("organization_id", organizationId)
    .order("opened_at", { ascending: false })
    .limit(limit);

  throwSessionError(error, "Não foi possível carregar os caixas");
  return ((data ?? []) as SessionRow[]).map(mapSession);
}

export async function findSessionSales(organizationId: string, sessionId: string): Promise<PosSessionSale[]> {
  const { data, error } = await supabase
    .from("orders")
    .select("id, order_number, total, status, created_at, order_payments ( method, amount )")
    .eq("organization_id", organizationId)
    .eq("pos_session_id", sessionId)
    .order("created_at", { ascending: false });

  throwSessionError(error, "Não foi possível carregar as vendas do caixa");
  return ((data ?? []) as unknown as SaleRow[]).map((row) => ({
    orderId: row.id,
    orderNumber: row.order_number,
    total: toNumber(row.total),
    status: row.status,
    createdAt: row.created_at,
    payments: (row.order_payments ?? []).map((payment) => ({ method: payment.method, amount: toNumber(payment.amount) })),
  }));
}

export async function findSessionMovements(organizationId: string, sessionId: string): Promise<PosSessionMovement[]> {
  const { data, error } = await supabase
    .from("pos_session_movements")
    .select("id, type, amount, reason, created_at")
    .eq("organization_id", organizationId)
    .eq("session_id", sessionId)
    .order("created_at", { ascending: true });

  throwSessionError(error, "Não foi possível carregar as retiradas e reforços");
  return ((data ?? []) as MovementRow[]).map((row) => ({
    id: row.id,
    type: row.type,
    amount: toNumber(row.amount),
    reason: row.reason,
    createdAt: row.created_at,
  }));
}

export async function callOpenSession(openingAmount: number): Promise<string> {
  const { data, error } = await supabase.rpc("open_pos_session", { p_opening_amount: openingAmount });
  throwSessionError(error, "Não foi possível abrir o caixa");
  return data as string;
}

export async function callRecordMovement(input: { sessionId: string; type: PosMovementType; amount: number; reason: string }): Promise<void> {
  const { error } = await supabase.rpc("record_pos_session_movement", {
    p_session_id: input.sessionId,
    p_type: input.type,
    p_amount: input.amount,
    p_reason: input.reason,
  });
  throwSessionError(error, "Não foi possível registrar no caixa");
}

export async function callCloseSession(input: { sessionId: string; countedCash: number; notes: string }): Promise<void> {
  const { error } = await supabase.rpc("close_pos_session", {
    p_session_id: input.sessionId,
    p_counted_cash: input.countedCash,
    p_notes: input.notes,
  });
  throwSessionError(error, "Não foi possível fechar o caixa");
}
