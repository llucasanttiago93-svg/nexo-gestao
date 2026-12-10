import type { AccountPayable } from "@/features/finance/finance.types";

const LABELS: Record<string, string> = {
  open: "Em aberto",
  partially_paid: "Parcialmente pago",
  paid: "Pago",
  overdue: "Vencido",
  cancelled: "Cancelado",
};

const CLASSES: Record<string, string> = {
  paid: "bg-emerald-50 text-emerald-700",
  partially_paid: "bg-amber-50 text-amber-700",
  overdue: "bg-red-50 text-red-700",
  cancelled: "bg-slate-100 text-slate-500",
};

/** Texto e cor do status de contas a pagar e de suas parcelas. */
export function getPayableStatus(status: AccountPayable["status"]) {
  return {
    label: LABELS[status] ?? status,
    className: CLASSES[status] ?? "bg-blue-50 text-blue-700",
  };
}
