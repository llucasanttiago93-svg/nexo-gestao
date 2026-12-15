const ORDER_STATUS_LABELS: Record<string, string> = {
  pending: "Em aberto",
  confirmed: "Confirmado",
  processing: "Processando",
  shipped: "Enviado",
  completed: "Concluído",
  delivered: "Entregue",
  cancelled: "Cancelado",
  paid: "Pago",
};

const ORDER_STATUS_CLASSES: Record<string, string> = {
  paid: "bg-green-50 text-green-700",
  completed: "bg-green-50 text-green-700",
  delivered: "bg-green-50 text-green-700",
  processing: "bg-amber-50 text-amber-700",
  confirmed: "bg-blue-50 text-blue-700",
  shipped: "bg-blue-50 text-blue-700",
  cancelled: "bg-red-50 text-red-700",
};

export function formatOrderStatus(status: string): string {
  return ORDER_STATUS_LABELS[status] ?? status;
}

export function getOrderStatusClass(status: string): string {
  return ORDER_STATUS_CLASSES[status] ?? "bg-slate-100 text-slate-700";
}
