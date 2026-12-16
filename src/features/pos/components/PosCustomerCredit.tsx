import { useCustomerCreditQuery } from "@/features/pos/hooks/pos.queries";
import { useSettings } from "@/features/settings/hooks/useSettings";

/** Embaixo do cliente escolhido: quanto ele deve e o saldo a favor que pode usar na compra. */
export function PosCustomerCredit({ customerId }: { customerId: string }) {
  const { formatCurrency } = useSettings();
  const credit = useCustomerCreditQuery(customerId || null, true).data;
  if (!customerId || !credit || (credit.open <= 0 && credit.saved <= 0)) return null;

  return (
    <p className="mt-1.5 flex flex-wrap gap-x-3 text-xs">
      {credit.open > 0 && <span className="text-amber-700">Deve {formatCurrency(credit.open)}</span>}
      {credit.saved > 0 && (
        <span className="font-medium text-emerald-700">
          Tem {formatCurrency(credit.saved)} de saldo: use "Saldo do cliente" no pagamento
        </span>
      )}
    </p>
  );
}
