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
    <div className="space-y-3 @container">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <PosProductSearch term={cart.term} results={cart.results} warning={cart.warning} onTermChange={cart.setTerm}
            onSubmit={picker.submit} onPick={picker.pick} inputRef={searchRef} quantityHint={cart.quantityHint} />
        </div>
        {/* Leitor ligado: o produto lido entra direto na venda. Desligado: escolha, confira e insira. */}
        <button type="button" role="switch" aria-checked={picker.scanner} onClick={picker.toggleScanner}
          title={picker.scanner ? "Leitor ligado: o produto lido entra direto na venda" : "Leitor desligado: escolha, confira e insira"}
          className="flex h-11 shrink-0 flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium text-slate-600">
          <span className={`relative h-5 w-9 rounded-full transition ${picker.scanner ? "bg-green-600" : "bg-slate-300"}`}>
            <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${picker.scanner ? "left-[18px]" : "left-0.5"}`} />
          </span>
          Leitor
        </button>
      </div>
      {!picker.scanner && <PosProductPreview picker={{ ...picker, insert }} />}
    </div>
  );
}
