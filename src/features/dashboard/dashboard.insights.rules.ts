/** Lucro bruto do mês: vendas menos custo dos produtos e taxas das formas de pagamento. */
export function calculateGrossProfit(revenue: number, cost: number, fees: number): number {
  return Math.round((revenue - cost - fees) * 100) / 100;
}

export interface GoalProgress {
  /** 0 a 100 (pode passar de 100 quando bate a meta). */
  percent: number;
  remaining: number;
  /** Quanto precisa vender por dia, nos dias que faltam, para bater a meta. */
  perDay: number;
}

/** Andamento da meta do mês, a partir do dia de hoje (1 a 31) e de quantos dias o mês tem. */
export function calculateGoalProgress(revenue: number, goal: number, day: number, daysInMonth: number): GoalProgress | null {
  if (goal <= 0) return null;
  const remaining = Math.max(goal - revenue, 0);
  const daysLeft = Math.max(daysInMonth - day + 1, 1);
  return {
    percent: Math.round((revenue / goal) * 100),
    remaining: Math.round(remaining * 100) / 100,
    perDay: Math.round((remaining / daysLeft) * 100) / 100,
  };
}

/** "Hoje", "Amanhã" ou "sexta, 18/12" para a data do aniversário (AAAA-MM-DD). */
export function describeBirthday(day: string, today: string): string {
  if (day === today) return "Hoje";
  const date = new Date(`${day}T12:00:00`);
  const tomorrow = new Date(`${today}T12:00:00`);
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (date.toDateString() === tomorrow.toDateString()) return "Amanhã";
  return date.toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "2-digit" });
}

/** Há quantos dias foi a última compra. */
export function daysSince(isoDate: string, now: Date): number {
  return Math.max(Math.floor((now.getTime() - new Date(isoDate).getTime()) / 86_400_000), 0);
}
