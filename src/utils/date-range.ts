export interface DateRange {
  /** Início em ISO (inclusivo). */
  start: string;
  /** Fim em ISO (exclusivo). */
  end: string;
}

/** Intervalo de um mês inteiro: 0 = mês atual, -1 = mês anterior. */
export function getMonthRange(offset: number, now = new Date()): DateRange {
  const start = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const end = new Date(now.getFullYear(), now.getMonth() + offset + 1, 1);

  return {
    start: start.toISOString(),
    end: end.toISOString(),
  };
}
