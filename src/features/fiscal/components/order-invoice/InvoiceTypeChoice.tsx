import { SALE_PRESENCE_OPTIONS } from "@/features/fiscal/fiscal.constants";

import type { FiscalModel, SalePresence } from "@/features/fiscal/fiscal.types";

interface InvoiceTypeChoiceProps {
  model: FiscalModel;
  presence: SalePresence;
  onModelChange: (model: FiscalModel) => void;
  onPresenceChange: (presence: SalePresence) => void;
}

const MODELS: { value: FiscalModel; label: string; hint: string }[] = [
  { value: "nfe", label: "NF-e (nota fiscal)", hint: "Para vendas com entrega, para empresas e vendas online." },
  { value: "nfce", label: "NFC-e (cupom fiscal)", hint: "Para venda no balcão, ao consumidor, na hora." },
];

const PRESENCES = SALE_PRESENCE_OPTIONS.filter((option) => option.value !== "marketplace");

export function InvoiceTypeChoice({ model, presence, onModelChange, onPresenceChange }: InvoiceTypeChoiceProps) {
  return (
    <div className="space-y-4">
      <fieldset className="grid gap-2 sm:grid-cols-2">
        <legend className="mb-2 text-sm font-medium text-[var(--color-text-primary)]">Tipo de nota</legend>
        {MODELS.map((option) => (
          <label
            key={option.value}
            className={`cursor-pointer rounded-lg border p-3 text-sm ${model === option.value ? "border-[var(--color-primary)] bg-blue-50" : "border-[var(--color-border)]"}`}
          >
            <input type="radio" className="sr-only" checked={model === option.value} onChange={() => onModelChange(option.value)} />
            <span className="font-medium text-[var(--color-text-primary)]">{option.label}</span>
            <span className="mt-0.5 block text-xs text-[var(--color-text-secondary)]">{option.hint}</span>
          </label>
        ))}
      </fieldset>

      {model === "nfe" && (
        <label className="block text-sm font-medium text-[var(--color-text-primary)]">
          Como foi a venda?
          <select
            value={presence}
            onChange={(event) => onPresenceChange(event.target.value as SalePresence)}
            className="mt-1.5 h-10 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm font-normal"
          >
            {PRESENCES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      )}
    </div>
  );
}
