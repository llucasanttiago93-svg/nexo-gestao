import { PICKUP } from "@/features/shipping/hooks/useFreightQuote";

import type { CartQuote, QuoteOption } from "@/features/shipping/shipping.types";

interface FreightOptionsProps {
  result: CartQuote;
  chosen: string | null;
  onChoose: (option: QuoteOption) => void;
  onPickup: () => void;
}

const money = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const number = (value: number) => value.toLocaleString("pt-BR", { maximumFractionDigits: 3 });
const days = (value: number | null) => (value === null ? "" : ` · ${value} ${value === 1 ? "dia útil" : "dias úteis"}`);

const OPTION = "flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left text-sm transition";
const optionClass = (selected: boolean, disabled = false) =>
  `${OPTION} ${selected ? "border-[var(--color-primary)] bg-blue-50 font-medium" : "border-[var(--color-border)] bg-white hover:bg-slate-50"} ${disabled ? "cursor-not-allowed opacity-60" : ""}`;

/** Serviços cotados (clicar preenche o frete) e a opção de retirar sem frete. */
export function FreightOptions({ result, chosen, onChoose, onPickup }: FreightOptionsProps) {
  const { size } = result;

  return (
    <div className="mt-3 space-y-2">
      <p className="text-xs text-[var(--color-text-muted)]">Clique numa opção para usar o valor no frete.</p>
      {result.options.map((option) => (
        <button key={option.serviceCode} type="button" disabled={option.price === null} aria-pressed={chosen === option.serviceCode}
          onClick={() => onChoose(option)} className={optionClass(chosen === option.serviceCode, option.price === null)}>
          <span className="text-[var(--color-text-primary)]">{option.serviceName}</span>
          <span className="text-right text-xs text-[var(--color-text-secondary)]">
            {option.price === null ? (option.problem ?? "Sem preço para este CEP") : `${money(option.price)}${days(option.days)}`}
          </span>
        </button>
      ))}
      <button type="button" aria-pressed={chosen === PICKUP} onClick={onPickup} className={optionClass(chosen === PICKUP)}>
        <span className="text-[var(--color-text-primary)]">Retirar na loja</span>
        <span className="text-xs text-[var(--color-text-secondary)]">sem frete</span>
      </button>
      <p className="text-xs leading-5 text-[var(--color-text-muted)]">
        Pacote estimado{result.boxName ? ` (${result.boxName})` : ""}: {number(size.lengthCm)} x {number(size.widthCm)} x {number(size.heightCm)} cm, {number(size.weightKg)} kg.
      </p>
    </div>
  );
}
