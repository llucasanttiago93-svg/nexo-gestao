import { ArrowDownCircle, ArrowLeftRight, ArrowUpCircle, type LucideIcon } from "lucide-react";

import type { CashMovement } from "@/features/finance/finance.types";

export interface AccountOption {
  id: string;
  name: string;
}

export type MovementKind = "transfer" | "income" | "expense";

export const MOVEMENT_STYLES: Record<MovementKind, { background: string; text: string; icon: LucideIcon; sign: string }> = {
  transfer: { background: "bg-blue-50", text: "text-blue-600", icon: ArrowLeftRight, sign: "" },
  income: { background: "bg-emerald-50", text: "text-emerald-600", icon: ArrowUpCircle, sign: "+" },
  expense: { background: "bg-red-50", text: "text-red-600", icon: ArrowDownCircle, sign: "-" },
};

export interface MovementView {
  movement: CashMovement;
  kind: MovementKind;
  title: string;
  /** Conta exibida na coluna "Conta" (origem, no caso de transferência). */
  accountName: string;
  /** "Origem → Destino" nas transferências. */
  transferRoute: string | null;
}

function getAccountName(accountId: string, accounts: AccountOption[]): string {
  return accounts.find((account) => account.id === accountId)?.name ?? "Conta financeira";
}

/**
 * Uma transferência gera dois registros no banco (saída na origem, entrada no destino),
 * mas a tela mostra uma linha só. Preferimos a saída como representante; se ela não
 * estiver na página atual, usamos o primeiro registro.
 */
export function collapseTransfers(movements: CashMovement[]): CashMovement[] {
  const result: CashMovement[] = [];
  const processed = new Set<string>();

  for (const movement of movements) {
    if (!movement.transferId) {
      result.push(movement);
      continue;
    }
    if (processed.has(movement.transferId)) continue;

    processed.add(movement.transferId);
    const related = movements.filter((item) => item.transferId === movement.transferId);
    result.push(related.find((item) => item.type === "expense") ?? related[0]);
  }

  return result;
}

/** Monta o que a linha da tabela precisa mostrar para uma movimentação. */
export function describeMovement(
  movement: CashMovement,
  movements: CashMovement[],
  accounts: AccountOption[],
): MovementView {
  if (!movement.transferId) {
    return {
      movement,
      kind: movement.type === "income" ? "income" : "expense",
      title: movement.description,
      accountName: getAccountName(movement.financialAccountId, accounts),
      transferRoute: null,
    };
  }

  const related = movements.filter((item) => item.transferId === movement.transferId);
  const source = related.find((item) => item.type === "expense") ?? movement;
  const destination = related.find((item) => item.type === "income") ?? movement;
  const sourceName = getAccountName(source.financialAccountId, accounts);

  return {
    movement,
    kind: "transfer",
    title: "Transferência entre contas",
    accountName: sourceName,
    transferRoute: `${sourceName} → ${getAccountName(destination.financialAccountId, accounts)}`,
  };
}
