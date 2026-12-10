import { AlertCircle, CircleCheck, Clock3, type LucideIcon } from "lucide-react";

import type { AccountReceivable } from "@/features/finance/finance.types";

interface StatusStyle {
  label: string;
  className: string;
  icon: LucideIcon;
}

const OPEN_STYLE: StatusStyle = { label: "Em aberto", className: "bg-amber-50 text-amber-700", icon: Clock3 };

/** Selo de status usado na listagem de contas a receber. */
const LIST_STATUS: Record<string, StatusStyle> = {
  paid: { label: "Pago", className: "bg-emerald-50 text-emerald-700", icon: CircleCheck },
  partially_paid: { label: "Parcial", className: "bg-blue-50 text-blue-700", icon: Clock3 },
  overdue: { label: "Vencido", className: "bg-red-50 text-red-700", icon: AlertCircle },
  cancelled: { label: "Cancelado", className: "bg-gray-100 text-gray-600", icon: AlertCircle },
  refunded: { label: "Estornado", className: "bg-purple-50 text-purple-700", icon: AlertCircle },
  open: OPEN_STYLE,
};

export function getReceivableListStatus(status: AccountReceivable["status"]): StatusStyle {
  return LIST_STATUS[status] ?? OPEN_STYLE;
}

const DETAIL_LABELS: Record<string, string> = {
  open: "Em aberto",
  partially_paid: "Parcialmente pago",
  paid: "Pago",
  overdue: "Vencido",
  cancelled: "Cancelado",
  refunded: "Estornado",
};

const DETAIL_CLASSES: Record<string, string> = {
  open: "bg-amber-50 text-amber-700",
  partially_paid: "bg-blue-50 text-blue-700",
  paid: "bg-emerald-50 text-emerald-700",
  overdue: "bg-red-50 text-red-700",
  cancelled: "bg-gray-100 text-gray-600",
  refunded: "bg-purple-50 text-purple-700",
};

/** Texto e cor do status na tela de detalhes (conta e parcelas). */
export function getReceivableDetailStatus(status: string) {
  return {
    label: DETAIL_LABELS[status] ?? status,
    className: DETAIL_CLASSES[status] ?? "bg-gray-100 text-gray-600",
  };
}
