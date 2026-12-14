/** Situação do fiado de um cliente: quanto deve, o limite e quanto ainda pode comprar fiado. */
export interface CustomerCredit {
  /** null = sem limite. */
  limit: number | null;
  /** Tudo que o cliente deve hoje (contas a receber em aberto). */
  open: number;
}

/** Quanto ainda cabe no limite (null = sem limite; nunca negativo). */
export function getAvailableCredit(credit: CustomerCredit): number | null {
  if (credit.limit === null) return null;
  return Math.max(Math.round((credit.limit - credit.open) * 100) / 100, 0);
}

/** Barra a venda fiado que passa do limite do cliente. */
export function getCreditLimitError(credit: CustomerCredit, onAccount: number, format: (value: number) => string): string | null {
  const available = getAvailableCredit(credit);
  if (available === null || onAccount <= available + 0.001) return null;
  if (available === 0) {
    return `Este cliente já usou todo o limite de fiado (${format(credit.limit ?? 0)}). Receba uma parte do que ele deve ou aumente o limite no cadastro do cliente.`;
  }
  return `O fiado passa do limite do cliente: ele ainda pode comprar ${format(available)} fiado. Receba o resto em outra forma de pagamento ou aumente o limite no cadastro.`;
}
