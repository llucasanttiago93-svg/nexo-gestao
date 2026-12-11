/**
 * Conciliação bancária: lê o extrato do banco (arquivo OFX) e compara
 * cada linha com as movimentações já lançadas no caixa.
 */

/** Uma linha do extrato do banco. Valor positivo é entrada; negativo, saída. */
export interface StatementEntry {
  id: string;
  date: string;
  amount: number;
  description: string;
}

export interface BankStatement {
  entries: StatementEntry[];
  /** Saldo final informado pelo banco, quando o arquivo traz. */
  bankBalance: number | null;
}

/** O mínimo de uma movimentação do caixa para comparar com o extrato. */
export interface MovementToMatch {
  id: string;
  type: "income" | "expense";
  amount: number;
  movementDate: string;
}

export interface ReconciliationLine {
  entry: StatementEntry;
  /** Movimentação do caixa que corresponde à linha; null quando falta lançar. */
  movementId: string | null;
}

/** Quantos dias de diferença ainda contam como o mesmo lançamento (o banco pode compensar depois). */
export const MATCH_DAY_TOLERANCE = 3;

function readTag(block: string, tag: string): string | null {
  const match = block.match(new RegExp(`<${tag}>([^<\\r\\n]*)`, "i"));
  const value = match?.[1].trim();
  return value ? value : null;
}

/** Aceita "-12.50", "-12,50" e "1.234,56". */
export function parseOfxAmount(value: string): number | null {
  const text = value.replace(/\s/g, "");
  const normalized = text.includes(",") ? text.replace(/\./g, "").replace(",", ".") : text;
  const amount = Number(normalized);
  return Number.isFinite(amount) ? Math.round(amount * 100) / 100 : null;
}

/** "20261201120000[-3:BRT]" → "2026-12-01". */
export function parseOfxDate(value: string): string | null {
  const match = value.match(/^(\d{4})(\d{2})(\d{2})/);
  return match ? `${match[1]}-${match[2]}-${match[3]}` : null;
}

function parseEntry(block: string, index: number): StatementEntry | null {
  const date = parseOfxDate(readTag(block, "DTPOSTED") ?? "");
  const amount = parseOfxAmount(readTag(block, "TRNAMT") ?? "");
  if (!date || amount === null || amount === 0) return null;

  const description = readTag(block, "MEMO") ?? readTag(block, "NAME") ?? "Lançamento do banco";
  const id = readTag(block, "FITID") ?? `${date}-${amount}-${index}`;
  return { id, date, amount, description };
}

/** Lê um arquivo OFX (o "extrato para outros programas" que todo banco oferece). */
export function parseOfx(text: string): BankStatement {
  const blocks = text.split(/<STMTTRN>/i).slice(1);
  const entries = blocks
    .map((block, index) => parseEntry(block.split(/<\/STMTTRN>/i)[0], index))
    .filter((entry): entry is StatementEntry => entry !== null);

  const balanceBlock = text.split(/<LEDGERBAL>/i)[1] ?? "";
  const balance = readTag(balanceBlock, "BALAMT");

  return { entries, bankBalance: balance ? parseOfxAmount(balance) : null };
}

function daysBetween(a: string, b: string): number {
  return Math.abs(Date.parse(`${a}T00:00:00Z`) - Date.parse(`${b}T00:00:00Z`)) / 86_400_000;
}

function findBestMatch(entry: StatementEntry, candidates: MovementToMatch[], used: Set<string>) {
  const type = entry.amount > 0 ? "income" : "expense";
  const amount = Math.abs(entry.amount);

  return candidates
    .filter((movement) => !used.has(movement.id))
    .filter((movement) => movement.type === type && Math.abs(movement.amount - amount) < 0.005)
    .map((movement) => ({ movement, distance: daysBetween(movement.movementDate, entry.date) }))
    .filter(({ distance }) => distance <= MATCH_DAY_TOLERANCE)
    .sort((a, b) => a.distance - b.distance)[0]?.movement;
}

/** Liga cada linha do extrato a uma movimentação do caixa (cada movimentação é usada uma vez só). */
export function matchStatement(
  entries: StatementEntry[],
  movements: MovementToMatch[],
): ReconciliationLine[] {
  const used = new Set<string>();

  return entries.map((entry) => {
    const match = findBestMatch(entry, movements, used);
    if (match) used.add(match.id);
    return { entry, movementId: match?.id ?? null };
  });
}

export interface ReconciliationSummary {
  matched: number;
  missing: number;
  missingIncome: number;
  missingExpense: number;
}

export function summarizeReconciliation(lines: ReconciliationLine[]): ReconciliationSummary {
  const missing = lines.filter((line) => line.movementId === null);
  const sum = (values: number[]) => Math.round(values.reduce((t, v) => t + v, 0) * 100) / 100;

  return {
    matched: lines.length - missing.length,
    missing: missing.length,
    missingIncome: sum(missing.filter((l) => l.entry.amount > 0).map((l) => l.entry.amount)),
    missingExpense: sum(missing.filter((l) => l.entry.amount < 0).map((l) => -l.entry.amount)),
  };
}

/** Período a buscar no caixa: do primeiro ao último dia do extrato, com a folga de dias. */
export function getStatementRange(entries: StatementEntry[]): { startDate: string; endDate: string } | null {
  if (entries.length === 0) return null;

  const dates = entries.map((entry) => entry.date).sort();
  const shift = (date: string, days: number) =>
    new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

  return {
    startDate: shift(dates[0], -MATCH_DAY_TOLERANCE),
    endDate: shift(dates[dates.length - 1], MATCH_DAY_TOLERANCE),
  };
}
