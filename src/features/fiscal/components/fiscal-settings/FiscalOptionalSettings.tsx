import { useState } from "react";

import { StepCard } from "@/components/ui/StepCard";
import { MarketplacesSettings } from "@/features/fiscal/components/fiscal-settings/MarketplacesSettings";
import { NfceCscSettings } from "@/features/fiscal/components/fiscal-settings/NfceCscSettings";

import type { FiscalSettings } from "@/features/fiscal/fiscal.types";

type OptionalBlock = "nfce" | "marketplaces";

/** Ajustes que nem toda empresa precisa: ficam fechados até a pessoa abrir. */
export function FiscalOptionalSettings({ settings }: { settings: FiscalSettings }) {
  const [open, setOpen] = useState<OptionalBlock | null>(null);
  const toggle = (block: OptionalBlock) => setOpen((current) => (current === block ? null : block));
  const marketplaces = settings.marketplaces.length;

  return (
    <div className="space-y-3">
      <div>
        <h2 className="text-base font-semibold text-[var(--color-text-primary)]">Outras opções</h2>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">Só se precisar. Dá para emitir nota sem mexer aqui.</p>
      </div>

      <StepCard
        title="Cupom fiscal no balcão (NFC-e)"
        badge="Opcional"
        description="Só precisa se for emitir cupom fiscal no PDV. O CSC é um código que você gera no site da SEFAZ do seu estado (ou pede ao contador)."
        summary={settings.nfceCscId ? `CSC cadastrado (ID ${settings.nfceCscId})` : undefined}
        open={open === "nfce"}
        onToggle={() => toggle("nfce")}
      >
        <NfceCscSettings settings={settings} />
      </StepCard>

      <StepCard
        title="Vendas por marketplace"
        badge="Opcional"
        description="Vende pelo Mercado Livre, Shopee ou outro site? A nota dessas vendas precisa dizer qual site intermediou. Cadastre cada um uma vez. O CNPJ do marketplace aparece no painel do vendedor (ou pergunte ao contador)."
        summary={marketplaces ? `${marketplaces} cadastrado(s)` : undefined}
        open={open === "marketplaces"}
        onToggle={() => toggle("marketplaces")}
      >
        <MarketplacesSettings settings={settings} />
      </StepCard>
    </div>
  );
}
