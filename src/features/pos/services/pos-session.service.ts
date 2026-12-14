import { getCurrentUserId } from "@/features/auth/services/current-user.service";
import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { summarizeSession } from "@/features/pos/pos.rules";
import {
  callCloseSession,
  callOpenSession,
  callRecordMovement,
  findOpenSession,
  findRecentSessions,
  findSessionMovements,
  findSessionSales,
} from "@/features/pos/repositories/pos-session.repository";

import type { PosMovementType, PosSession, PosSessionMovement, PosSessionSale, PosSessionSummary } from "@/features/pos/pos.types";

/** Caixa aberto por quem está usando o sistema (ou null). */
export async function getMyOpenSession(): Promise<PosSession | null> {
  const [organizationId, userId] = await Promise.all([getCurrentOrganizationId(), getCurrentUserId()]);
  return findOpenSession(organizationId, userId);
}

export interface SessionDetails {
  sales: PosSessionSale[];
  movements: PosSessionMovement[];
  summary: PosSessionSummary;
}

/** Vendas, retiradas/reforços e o resumo do caixa. */
export async function getSessionDetails(session: PosSession): Promise<SessionDetails> {
  const organizationId = await getCurrentOrganizationId();
  const [sales, movements] = await Promise.all([
    findSessionSales(organizationId, session.id),
    findSessionMovements(organizationId, session.id),
  ]);
  return { sales, movements, summary: summarizeSession(session, sales, movements) };
}

export async function getRecentSessions(): Promise<PosSession[]> {
  return findRecentSessions(await getCurrentOrganizationId(), 20);
}

export async function openSession(openingAmount: number): Promise<string> {
  if (!(openingAmount >= 0)) throw new Error("O troco inicial não pode ser negativo.");
  return callOpenSession(Math.round(openingAmount * 100) / 100);
}

export async function recordSessionMovement(input: { sessionId: string; type: PosMovementType; amount: number; reason: string }): Promise<void> {
  if (!(input.amount > 0)) throw new Error("Informe um valor maior que zero.");
  if (input.type === "withdrawal" && !input.reason.trim()) throw new Error("Diga o motivo da retirada (ex.: depósito no banco).");
  await callRecordMovement(input);
}

export async function closeSession(input: { sessionId: string; countedCash: number; notes: string }): Promise<void> {
  if (!(input.countedCash >= 0)) throw new Error("Informe quanto dinheiro tem na gaveta (pode ser 0).");
  await callCloseSession(input);
}
