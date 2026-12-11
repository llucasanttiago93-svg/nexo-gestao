import { Link } from "react-router-dom";

import type { FiscalMarketplace } from "@/features/fiscal/fiscal.types";

interface MarketplaceChoiceProps {
  marketplaces: FiscalMarketplace[];
  value: string | null;
  onChange: (id: string | null) => void;
}

/** Qual marketplace intermediou a venda (vai na nota). */
export function MarketplaceChoice({ marketplaces, value, onChange }: MarketplaceChoiceProps) {
  if (marketplaces.length === 0) {
    return (
      <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
        Cadastre o marketplace primeiro em{" "}
        <Link to="/invoices/settings" className="font-medium underline">
          Notas fiscais &gt; Configurar
        </Link>
        . É feito uma vez só.
      </p>
    );
  }

  return (
    <label className="block text-sm font-medium text-[var(--color-text-primary)]">
      Qual marketplace?
      <select
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value || null)}
        className="mt-1.5 h-10 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm font-normal"
      >
        <option value="">Escolha...</option>
        {marketplaces.map((item) => (
          <option key={item.id} value={item.id}>
            {item.name} (loja: {item.sellerId})
          </option>
        ))}
      </select>
    </label>
  );
}
