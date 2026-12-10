import { POS_PAYMENT_METHODS } from "@/features/pos/pos.constants";

import type { PosPaymentMethod } from "@/features/pos/pos.types";

interface PosPaymentMethodsProps {
  value: PosPaymentMethod;
  onChange: (value: PosPaymentMethod) => void;
}

export function PosPaymentMethods({ value, onChange }: PosPaymentMethodsProps) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2">
      {POS_PAYMENT_METHODS.map((method) => (
        <button
          key={method.value}
          type="button"
          onClick={() => onChange(method.value)}
          aria-pressed={value === method.value}
          className={`h-11 rounded-lg border text-sm font-medium transition ${
            value === method.value
              ? "border-blue-600 bg-blue-50 text-blue-700"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          {method.label}
        </button>
      ))}
    </div>
  );
}
