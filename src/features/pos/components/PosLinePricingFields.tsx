import { QuantityStepper } from "@/features/orders/components/order-create/QuantityStepper";
import { PosMoneyDiscountField } from "@/features/pos/components/PosMoneyDiscountField";
import { POS_FIELD, POS_LABEL } from "@/features/pos/components/pos.styles";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { LinePricingForm } from "@/features/pos/hooks/useLinePricing";

interface PosLinePricingFieldsProps {
  idPrefix: string;
  productName: string;
  quantity: number;
  max: number;
  onQuantityChange: (value: number) => void;
  pricing: LinePricingForm;
}

/** Quantidade, valor unitário e desconto do item, com o total do item já calculado. */
export function PosLinePricingFields({ idPrefix, productName, quantity, max, onQuantityChange, pricing }: PosLinePricingFieldsProps) {
  const { formatCurrency } = useSettings();
  const { unitPrice, discount } = pricing.resolve(quantity);
  const total = Math.round((unitPrice * quantity - discount) * 100) / 100;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 @xl:grid-cols-4">
        <div>
          <span className={POS_LABEL}>Quantidade</span>
          <QuantityStepper value={quantity} max={Math.max(max, 1)} onChange={onQuantityChange} labelSuffix={`de ${productName}`}
            className="h-11 w-full rounded-lg border border-slate-200" buttonClassName="h-full w-11" inputClassName="w-full text-center text-sm" iconSize={16} />
        </div>
        <div>
          <label htmlFor={`${idPrefix}-price`} className={POS_LABEL}>Valor unitário (R$)</label>
          <input id={`${idPrefix}-price`} inputMode="decimal" value={pricing.priceText} onChange={(event) => pricing.setPriceText(event.target.value)} className={POS_FIELD} />
        </div>
        <PosMoneyDiscountField id={`${idPrefix}-discount`} label="Desconto no item" value={pricing.discountText} mode={pricing.discountMode}
          onChange={pricing.setDiscountText} onToggleMode={pricing.toggleDiscountMode} />
        <div className="text-right min-[400px]:self-end">
          <span className="block text-xs text-slate-500">Total do item{discount > 0 ? ` (− ${formatCurrency(discount)})` : ""}</span>
          <span className="text-xl font-bold text-slate-900">{formatCurrency(total)}</span>
        </div>
      </div>
    </div>
  );
}
