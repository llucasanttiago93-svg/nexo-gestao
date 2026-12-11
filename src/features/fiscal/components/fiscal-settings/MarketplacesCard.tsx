import { Plus, Trash2 } from "lucide-react";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { FiscalSectionTitle } from "@/features/fiscal/components/fiscal-settings/FiscalSectionTitle";
import { SECTION_CLASS } from "@/features/fiscal/components/fiscal-settings/fiscal-settings.styles";
import { useMarketplaces } from "@/features/fiscal/hooks/useMarketplaces";
import { formatDocument } from "@/utils/documents";

import type { FiscalSettings } from "@/features/fiscal/fiscal.types";

/** Marketplaces onde a empresa vende: vão na NF-e como "intermediador" da venda. */
export function MarketplacesCard({ settings }: { settings: FiscalSettings }) {
  const marketplaces = useMarketplaces();

  return (
    <section className={SECTION_CLASS}>
      <FiscalSectionTitle
        title="Marketplaces — opcional"
        description="Vende pelo Mercado Livre, Shopee ou outro site? A nota dessas vendas precisa dizer qual site intermediou. Cadastre cada um uma vez. O CNPJ do marketplace aparece no painel do vendedor (ou pergunte ao contador)."
      />

      {settings.marketplaces.length === 0 ? (
        <p className="text-sm text-gray-500">Nenhum marketplace cadastrado.</p>
      ) : (
        <ul className="divide-y divide-[var(--color-border)] rounded-lg border border-[var(--color-border)]">
          {settings.marketplaces.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 p-3 text-sm">
              <span>
                <span className="font-medium">{item.name}</span>
                <span className="block text-xs text-gray-500">
                  CNPJ {formatDocument(item.cnpj)} · sua loja: {item.sellerId}
                </span>
              </span>
              <Button variant="ghost" size="sm" disabled={marketplaces.isRemoving} onClick={() => marketplaces.removeOne(item.id)}>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Remover
              </Button>
            </li>
          ))}
        </ul>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <Input id="mkt-name" label="Nome" placeholder="Ex.: Mercado Livre" value={marketplaces.form.name} onChange={(event) => marketplaces.setField("name", event.target.value)} />
        <Input id="mkt-cnpj" label="CNPJ do marketplace" value={marketplaces.form.cnpj} onChange={(event) => marketplaces.setField("cnpj", event.target.value)} />
        <Input
          id="mkt-seller"
          label="Sua loja no marketplace"
          helperText="Nome ou código da sua conta de vendedor."
          value={marketplaces.form.sellerId}
          onChange={(event) => marketplaces.setField("sellerId", event.target.value)}
        />
      </div>

      {marketplaces.message && (
        <p className={`text-sm ${marketplaces.message.ok ? "text-green-700" : "text-red-700"}`}>{marketplaces.message.text}</p>
      )}

      <Button variant="secondary" loading={marketplaces.isAdding} onClick={marketplaces.submit}>
        <Plus className="h-4 w-4" aria-hidden="true" />
        Cadastrar marketplace
      </Button>
    </section>
  );
}
