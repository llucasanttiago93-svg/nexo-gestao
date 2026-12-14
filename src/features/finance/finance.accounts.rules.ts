/** Motivo para não salvar a conta, ou `null` se está tudo certo. */
export function getAccountFormError(input: { name: string; initialBalance: number }): string | null {
  if (!input.name.trim()) return "Dê um nome para a conta. Ex.: Caixa da loja, Itaú, Nubank.";
  if (!Number.isFinite(input.initialBalance)) return "Informe o saldo inicial em reais (pode ser 0).";

  return null;
}

/** Motivo para não transferir, ou `null` se está tudo certo. */
export function getTransferError(input: { sourceAccountId: string; destinationAccountId: string; amount: number }): string | null {
  if (!input.sourceAccountId || !input.destinationAccountId) return "Escolha de qual conta sai e para qual vai.";
  if (input.sourceAccountId === input.destinationAccountId) return "Escolha duas contas diferentes.";
  if (!Number.isFinite(input.amount) || input.amount <= 0) return "Informe um valor maior que zero.";

  return null;
}

/** "1.234,56" ou "1234.56" → número; vazio = 0. */
export function parseMoneyInput(value: string): number {
  const text = value.trim();
  if (!text) return 0;
  const normalized = text.includes(",") ? text.replace(/\./g, "").replace(",", ".") : text;
  return Number(normalized);
}
