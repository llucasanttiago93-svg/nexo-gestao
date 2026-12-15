import type { QuoteOption, ShippingService } from "@/features/shipping/shipping.types";

interface ServiceOptionsProps {
  services: ShippingService[];
  value: string;
  onChange: (code: string) => void;
  quotes: QuoteOption[] | null;
}

const money = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function quoteText(quote: QuoteOption | undefined): string | null {
  if (!quote) return null;
  if (quote.problem && quote.price === null) return quote.problem;
  const parts = [
    quote.price !== null ? money(quote.price) : null,
    quote.days !== null ? `${quote.days} ${quote.days === 1 ? "dia útil" : "dias úteis"}` : null,
  ];
  return parts.filter(Boolean).join(" · ") || "Sem preço para este CEP";
}

/** Serviços do contrato (PAC, SEDEX...), com preço e prazo depois de cotar. */
export function ServiceOptions({ services, value, onChange, quotes }: ServiceOptionsProps) {
  if (services.length === 0) {
    return <p className="text-sm text-[var(--color-text-secondary)]">Cadastre os serviços do seu contrato (PAC, SEDEX...) em Configurações › Envio e etiquetas.</p>;
  }

  return (
    <fieldset className="space-y-2">
      <legend className="mb-1.5 text-sm font-medium text-[var(--color-text-primary)]">Serviço</legend>
      {services.map((service) => {
        const detail = quoteText(quotes?.find((quote) => quote.serviceCode === service.code));
        return (
          <label
            key={service.code}
            className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg border p-3 text-sm ${value === service.code ? "border-[var(--color-primary)] bg-blue-50/50" : "border-[var(--color-border)]"}`}
          >
            <span className="flex items-center gap-2">
              <input type="radio" name="shipping-service" value={service.code} checked={value === service.code} onChange={() => onChange(service.code)} />
              <span className="font-medium text-[var(--color-text-primary)]">{service.name}</span>
            </span>
            {detail && <span className="text-right text-xs text-[var(--color-text-secondary)]">{detail}</span>}
          </label>
        );
      })}
    </fieldset>
  );
}
