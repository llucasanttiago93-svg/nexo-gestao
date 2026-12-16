import type { CartQuote, QuoteOption } from "@/features/shipping/shipping.types";

interface PosCorreiosOptionsProps {
  result: CartQuote;
  chosen: string | null;
  onChoose: (option: QuoteOption) => void;
}

const money = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const number = (value: number) => value.toLocaleString("pt-BR", { maximumFractionDigits: 3 });
const days = (value: number | null) => (value === null ? "" : ` · ${value} ${value === 1 ? "dia útil" : "dias úteis"}`);

/** Serviços cotados: clicar escolhe e põe o valor no frete. */
export function PosCorreiosOptions({ result, chosen, onChoose }: PosCorreiosOptionsProps) {
  const { size } = result;
  return (
    <div className="space-y-2">
      <p className="text-xs text-slate-500">Clique no serviço para usar no frete.</p>
      {result.options.map((option) => {
        const selected = chosen === option.serviceCode;
        return (
          <button key={option.serviceCode} type="button" disabled={option.price === null} aria-pressed={selected} onClick={() => onChoose(option)}
            className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition disabled:cursor-not-allowed disabled:opacity-60 ${selected ? "border-green-600 bg-green-50 font-semibold" : "border-slate-200 bg-white hover:bg-slate-50"}`}>
            <span className="min-w-0 truncate text-slate-900">{option.serviceName}</span>
            <span className="shrink-0 text-right text-xs text-slate-600">
              {option.price === null ? (option.problem ?? "Sem preço para este CEP") : `${money(option.price)}${days(option.days)}`}
            </span>
          </button>
        );
      })}
      <p className="text-xs leading-5 text-slate-500">
        Caixa{result.boxName ? ` ${result.boxName}` : ""}: {number(size.lengthCm)} x {number(size.widthCm)} x {number(size.heightCm)} cm, {number(size.weightKg)} kg.
      </p>
    </div>
  );
}
