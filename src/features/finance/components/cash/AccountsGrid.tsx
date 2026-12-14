import { Landmark, Wallet } from "lucide-react";

import { ACCOUNT_TYPE_LABELS } from "@/features/finance/finance.constants";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { FinanceAccount } from "@/features/finance/finance.types";

interface AccountsGridProps {
  accounts: FinanceAccount[];
  isLoading: boolean;
  /** "compact" na visão geral; "detailed" na aba de caixas e bancos. */
  variant: "compact" | "detailed";
  /** Mostra "Editar" em cada conta (aba Caixas e bancos). */
  onEdit?: (account: FinanceAccount) => void;
}

function AccountCard({ account, variant, onEdit }: { account: FinanceAccount; variant: AccountsGridProps["variant"]; onEdit?: AccountsGridProps["onEdit"] }) {
  const { formatCurrency } = useSettings();
  const detailed = variant === "detailed";
  const bankName = account.bankName && (
    <p className="mt-1 text-xs text-gray-500">{account.bankName}</p>
  );

  return (
    <div className={`rounded-xl border border-gray-200 bg-white p-5 shadow-sm ${account.isActive ? "" : "opacity-60"}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className={`font-semibold text-gray-900 ${detailed ? "" : "text-sm"}`}>{account.name}</p>
          <p className={`mt-1 text-xs text-gray-500 ${detailed ? "" : "capitalize"}`}>
            {ACCOUNT_TYPE_LABELS[account.type] ?? ACCOUNT_TYPE_LABELS.credit_card}
          </p>
          {detailed && bankName}
        </div>

        <div className="rounded-lg bg-gray-100 p-2">
          <Landmark className="h-4 w-4 text-gray-600" />
        </div>
      </div>

      <p className={`mt-5 font-bold text-gray-900 ${detailed ? "text-2xl" : "text-xl"}`}>
        {formatCurrency(account.currentBalance)}
      </p>

      {detailed ? (
        <div className="mt-1 flex items-center justify-between gap-2">
          <p className="text-xs text-gray-500">{account.isActive ? "Saldo atual" : "Conta fora de uso"}</p>
          {onEdit && (
            <button type="button" onClick={() => onEdit(account)} className="text-xs font-medium text-blue-600 hover:underline">
              Editar
            </button>
          )}
        </div>
      ) : bankName}
    </div>
  );
}

export function AccountsGrid({ accounts, isLoading, variant, onEdit }: AccountsGridProps) {
  if (isLoading) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6 text-sm text-gray-500">
        Carregando contas...
      </div>
    );
  }

  if (accounts.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center">
        <Wallet className="mx-auto h-8 w-8 text-gray-400" />
        <p className="mt-3 text-sm font-medium text-gray-900">Nenhuma conta cadastrada</p>
        <p className="mt-1 text-sm text-gray-500">
          {variant === "detailed"
            ? "Clique em \"Nova conta\" e cadastre o caixa da loja e cada banco (ex.: Itaú, Nubank)."
            : "Cadastre o caixa da loja e seus bancos em Financeiro › Caixas e bancos."}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {accounts.map((account) => (
        <AccountCard key={account.id} account={account} variant={variant} onEdit={onEdit} />
      ))}
    </div>
  );
}
