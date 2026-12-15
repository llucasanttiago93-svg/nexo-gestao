import { Truck } from "lucide-react";
import { Link } from "react-router-dom";

import Button from "@/components/ui/Button";
import { Can } from "@/features/permissions/components/Can";
import { FreightOptions } from "@/features/shipping/components/freight-quote/FreightOptions";
import { useFreightQuote, type FreightQuoteOptions } from "@/features/shipping/hooks/useFreightQuote";

const INPUT = "h-10 min-w-0 flex-1 rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

/**
 * Calcula o frete dos Correios para o carrinho e preenche o campo Frete com o serviço escolhido.
 * Use com `key` = CEP do cliente, para o CEP mudar quando trocar o cliente.
 */
export function FreightQuote(props: FreightQuoteOptions) {
  const quote = useFreightQuote(props);

  if (quote.isLoading) return null;

  if (!quote.connected) {
    return (
      <Can permission="settings.edit">
        <Link to="/settings/shipping" className="block rounded-lg bg-blue-50 p-2.5 text-xs leading-5 text-blue-800 hover:bg-blue-100">
          Para calcular o frete dos Correios aqui, ligue o seu contrato em <strong>Configurações › Envio e etiquetas</strong>.
        </Link>
      </Can>
    );
  }

  return (
    <div className="rounded-lg border border-[var(--color-border)] bg-slate-50/60 p-3">
      <p className="flex items-center gap-2 text-sm font-medium text-[var(--color-text-primary)]">
        <Truck className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
        Calcular frete (Correios)
      </p>
      <div className="mt-2 flex gap-2">
        <input aria-label="CEP de entrega" placeholder="CEP de entrega" inputMode="numeric" maxLength={9} value={quote.zip}
          onChange={(event) => quote.setZip(event.target.value)} className={INPUT} />
        <Button type="button" size="sm" variant="secondary" onClick={quote.calculate} loading={quote.isQuoting} disabled={!quote.canCalculate} className="h-10">
          Calcular
        </Button>
      </div>
      {!quote.canCalculate && <p className="mt-2 text-xs text-[var(--color-text-muted)]">Adicione os produtos para calcular o frete.</p>}
      {quote.error && <p role="alert" className="mt-2 text-xs leading-5 text-red-700">{quote.error}</p>}
      {quote.isStale && !quote.isQuoting && (
        <p className="mt-2 text-xs leading-5 text-amber-700">Os produtos ou o CEP mudaram: clique em Calcular de novo.</p>
      )}
      {quote.result && <FreightOptions result={quote.result} chosen={quote.chosen} onChoose={quote.choose} onPickup={quote.pickup} />}
    </div>
  );
}
