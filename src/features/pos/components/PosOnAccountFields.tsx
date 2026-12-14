import { useCustomerCreditQuery } from "@/features/pos/hooks/pos.queries";
import { getAvailableCredit, type CustomerCredit } from "@/features/pos/pos.credit.rules";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { usePosCheckout } from "@/features/pos/hooks/usePosCheckout";

const FIELD = "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

function CreditLine({ credit }: { credit: CustomerCredit }) {
  const { formatCurrency } = useSettings();
  const available = getAvailableCredit(credit);
  return (
    <p className="text-sm text-amber-900">
      Já deve {formatCurrency(credit.open)}
      {available === null ? " · sem limite de fiado" : ` · ainda pode comprar ${formatCurrency(available)} fiado`}
    </p>
  );
}

/** Fiado: quando o cliente paga e o aviso de que precisa escolher quem vai pagar. */
export function PosOnAccountFields({ checkout }: { checkout: ReturnType<typeof usePosCheckout> }) {
  const credit = useCustomerCreditQuery(checkout.customerId || null, checkout.onAccount);
  if (!checkout.onAccount) return null;

  return (
    <div className="space-y-2 rounded-lg border border-amber-200 bg-amber-50 p-3">
      {!checkout.customerId && (
        <p className="text-sm text-amber-800">Fiado precisa de cliente: escolha acima quem vai pagar depois.</p>
      )}
      {credit.data && <CreditLine credit={credit.data} />}
      <label className="block">
        <span className="mb-1 block text-xs font-medium text-amber-900">O cliente paga até</span>
        <input type="date" value={checkout.dueDate} onChange={(e) => checkout.setDueDate(e.target.value)} className={FIELD} />
      </label>
      <p className="text-xs text-amber-800">O valor fica em Financeiro › Contas a receber, no nome do cliente.</p>
    </div>
  );
}
