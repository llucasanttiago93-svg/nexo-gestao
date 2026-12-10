import type { ActivityAction, ActivityEntry } from "@/features/activity/activity.types";

export const ACTIVITY_AREAS: Record<string, string> = {
  customers: "Cliente",
  suppliers: "Fornecedor",
  purchases: "Compra",
  products: "Produto",
  categories: "Categoria",
  orders: "Pedido",
  accounts_receivable: "Conta a receber",
  accounts_receivable_installments: "Parcela a receber",
  accounts_payable: "Conta a pagar",
  accounts_payable_installments: "Parcela a pagar",
  finance_accounts: "Conta bancária",
  organization_members: "Membro da equipe",
  company_profiles: "Perfil da empresa",
  company_preferences: "Preferências",
};

const ACTION_VERBS: Record<ActivityAction, string> = {
  insert: "criou",
  update: "alterou",
  delete: "excluiu",
};

const FIELD_LABELS: Record<string, string> = {
  name: "nome",
  description: "descrição",
  price: "preço",
  cost_price: "custo",
  stock: "estoque",
  stock_quantity: "estoque",
  min_stock: "estoque mínimo",
  sku: "Código (SKU)",
  status: "status",
  payment_status: "pagamento",
  payment_method: "forma de pagamento",
  amount: "valor",
  paid_amount: "valor pago",
  total_amount: "valor total",
  due_date: "vencimento",
  email: "e-mail",
  phone: "telefone",
  document: "documento",
  role_id: "papel",
  category_id: "categoria",
  discount: "desconto",
  shipping: "frete",
  total: "total",
  notes: "observações",
};

export function getAreaLabel(tableName: string): string {
  return ACTIVITY_AREAS[tableName] ?? tableName;
}

/** "Ana alterou Produto “Camisa”". */
export function describeActivity(entry: ActivityEntry): string {
  const who = entry.userName ?? (entry.userId ? "Usuário sem nome" : "O sistema");
  const what = getAreaLabel(entry.tableName);
  const label = entry.recordLabel ? ` “${entry.recordLabel}”` : "";

  return `${who} ${ACTION_VERBS[entry.action]} ${what.toLowerCase()}${label}`;
}

/** Campos alterados, já traduzidos ("preço, estoque"). Campos internos ficam de fora. */
export function describeChangedFields(entry: ActivityEntry): string | null {
  if (entry.action !== "update" || !entry.changedFields) return null;

  const labels = Object.keys(entry.changedFields)
    .map((field) => FIELD_LABELS[field])
    .filter((label): label is string => Boolean(label));

  return labels.length > 0 ? labels.join(", ") : null;
}
