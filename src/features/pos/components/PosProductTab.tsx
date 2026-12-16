import type { RefObject } from "react";

import { PosProductPreview } from "@/features/pos/components/PosProductPreview";
import { PosProductSearch } from "@/features/pos/components/PosProductSearch";

import type { usePosCart } from "@/features/pos/hooks/usePosCart";
import type { PosProductPicker } from "@/features/pos/hooks/usePosProductPicker";

interface PosProductTabProps {
  cart: ReturnType<typeof usePosCart>;
  picker: PosProductPicker;
  searchRef: RefObject<HTMLInputElement | null>;
}

/** Aba Produto: buscar, ver a ficha e inserir. Com o leitor ligado, o produto lido entra direto. */
export function PosProductTab({ cart, picker, searchRef }: PosProductTabProps) {
  const insert = () => {
    picker.insert();
    searchRef.current?.focus();
  };

  return (
    <div className="space-y-4">
      <label className="flex items-center justify-between gap-3 text-sm text-slate-700">
        <span>
          Leitor de código de barras
          <span className="block text-xs text-slate-400">{picker.scanner ? "Ligado: o produto lido entra direto na venda" : "Desligado: escolha, confira e insira"}</span>
        </span>
        <button type="button" role="switch" aria-checked={picker.scanner} onClick={picker.toggleScanner} title="Ligar ou desligar o leitor"
          className={`relative h-6 w-11 shrink-0 rounded-full transition ${picker.scanner ? "bg-green-600" : "bg-slate-300"}`}>
          <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${picker.scanner ? "left-[22px]" : "left-0.5"}`} />
        </button>
      </label>
      <PosProductSearch term={cart.term} results={cart.results} warning={cart.warning} onTermChange={cart.setTerm}
        onSubmit={picker.submit} onPick={picker.pick} inputRef={searchRef} quantityHint={cart.quantityHint} />
      {!picker.scanner && <PosProductPreview picker={{ ...picker, insert }} />}
    </div>
  );
}
