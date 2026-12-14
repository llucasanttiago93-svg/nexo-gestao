/** "Quem está me devendo": contas a receber em aberto agrupadas por cliente. */

export interface DebtorRow {
  amount: number | string;
  paid_amount: number | string;
  due_date: string;
  customerId: string | null;
  name: string;
  phone: string | null;
}

export interface Debtor {
  customerId: string | null;
  name: string;
  phone: string | null;
  open: number;
  overdue: number;
  oldestDueDate: string;
  count: number;
}

const round = (value: number) => Math.round(value * 100) / 100;

export function groupDebtors(rows: DebtorRow[], today: string): Debtor[] {
  const byCustomer = new Map<string, Debtor>();
  for (const row of rows) {
    const open = Number(row.amount) - Number(row.paid_amount);
    if (open <= 0) continue;
    const key = row.customerId ?? "sem-cliente";
    const debtor = byCustomer.get(key) ?? { customerId: row.customerId, name: row.name, phone: row.phone, open: 0, overdue: 0, oldestDueDate: row.due_date, count: 0 };
    debtor.open = round(debtor.open + open);
    if (row.due_date < today) debtor.overdue = round(debtor.overdue + open);
    if (row.due_date < debtor.oldestDueDate) debtor.oldestDueDate = row.due_date;
    debtor.count += 1;
    byCustomer.set(key, debtor);
  }
  // Atrasados primeiro, depois quem deve mais.
  return [...byCustomer.values()].sort((a, b) => Number(b.overdue > 0) - Number(a.overdue > 0) || b.open - a.open);
}

/** Mensagem educada de lembrete para o WhatsApp. */
export function buildReminderMessage(debtor: Debtor, companyName: string, format: { currency: (value: number) => string; date: (iso: string) => string }): string {
  const firstName = debtor.name.split(" ")[0];
  const when = debtor.overdue > 0 ? `com vencimento desde ${format.date(debtor.oldestDueDate)}` : `que vence em ${format.date(debtor.oldestDueDate)}`;
  return `Olá, ${firstName}! Aqui é da ${companyName}. Passando para lembrar do valor de ${format.currency(debtor.open)} ${when}. Qualquer dúvida, é só chamar. Obrigado!`;
}
