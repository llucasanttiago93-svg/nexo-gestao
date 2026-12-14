/** Cobrança de um pedido: quantas parcelas, quando vence a primeira e de quanto em quanto tempo. */
export interface OrderBillingInput {
  orderId: string;
  installments: number;
  /** AAAA-MM-DD */
  firstDueDate: string;
  intervalDays: number;
  paymentMethod: string | null;
}

export interface InstallmentPreview {
  number: number;
  dueDate: string;
  amount: number;
}

export const INTERVAL_OPTIONS = [
  { value: 30, label: "a cada 30 dias" },
  { value: 15, label: "a cada 15 dias" },
  { value: 7, label: "a cada 7 dias" },
];

function addDays(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + days));
  return date.toISOString().slice(0, 10);
}

/**
 * As parcelas como o banco vai criar: valor dividido com os centavos que sobram na última.
 * Ex.: R$ 100 em 3x = 33,33 + 33,33 + 33,34.
 */
export function buildInstallmentPreview(total: number, input: Pick<OrderBillingInput, "installments" | "firstDueDate" | "intervalDays">): InstallmentPreview[] {
  const count = Math.max(1, Math.floor(input.installments));
  const base = Math.floor((total / count) * 100) / 100;
  return Array.from({ length: count }, (_, index) => ({
    number: index + 1,
    dueDate: addDays(input.firstDueDate, index * input.intervalDays),
    amount: index === count - 1 ? Math.round((total - base * (count - 1)) * 100) / 100 : base,
  }));
}

export function getOrderBillingError(input: OrderBillingInput): string | null {
  if (!Number.isInteger(input.installments) || input.installments < 1 || input.installments > 24) return "Escolha de 1 a 24 parcelas.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.firstDueDate)) return "Escolha a data da primeira parcela.";
  if (input.intervalDays < 1) return "Escolha de quanto em quanto tempo vencem as parcelas.";
  return null;
}
