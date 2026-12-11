import { getTenantScope } from "@/features/organization/services/organization.service";
import {
  callRecordCashMovement,
  findMovementsToMatch,
} from "@/features/finance/repositories/reconciliation.repository";
import {
  getStatementRange,
  matchStatement,
  type ReconciliationLine,
  type StatementEntry,
} from "@/features/finance/finance.reconciliation.rules";

/** Compara as linhas do extrato com o que já está lançado na conta escolhida. */
export async function reconcileStatement(
  accountId: string,
  entries: StatementEntry[],
): Promise<ReconciliationLine[]> {
  const range = getStatementRange(entries);
  if (!range) return [];

  const movements = await findMovementsToMatch(await getTenantScope(), { accountId, ...range });
  return matchStatement(entries, movements);
}

export interface RecordEntriesResult {
  recorded: number;
  failed: number;
  /** Último erro, para a tela mostrar em palavras simples. */
  lastError: unknown;
}

/** Lança no caixa as linhas do extrato que faltavam, uma de cada vez. */
export async function recordStatementEntries(
  accountId: string,
  entries: StatementEntry[],
): Promise<RecordEntriesResult> {
  const result: RecordEntriesResult = { recorded: 0, failed: 0, lastError: null };

  for (const entry of entries) {
    try {
      await callRecordCashMovement({
        accountId,
        type: entry.amount > 0 ? "income" : "expense",
        amount: Math.abs(entry.amount),
        movementDate: entry.date,
        description: entry.description,
      });
      result.recorded += 1;
    } catch (error) {
      result.failed += 1;
      result.lastError = error;
    }
  }

  return result;
}
