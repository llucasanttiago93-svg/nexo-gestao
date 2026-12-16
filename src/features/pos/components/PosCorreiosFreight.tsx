import { Link } from "react-router-dom";

import Button from "@/components/ui/Button";
import { PosCorreiosOptions } from "@/features/pos/components/PosCorreiosOptions";
import { POS_FIELD, POS_LABEL } from "@/features/pos/components/pos.styles";
import { usePosCorreiosQuote } from "@/features/pos/hooks/usePosCorreiosQuote";
import { PackageFields } from "@/features/shipping/components/PackageFields";

import type { OrderCreateItem } from "@/features/orders/orders.types";
import type { PosShippingState } from "@/features/pos/hooks/usePosShipping";

interface PosCorreiosFreightProps {
  shipping: PosShippingState;
  items: OrderCreateItem[];
  customerZip: string;
}

/** Correios: CEP e caixa (cadastrada ou medida na hora), calcular e escolher o serviço. O valor vai para o total. */
export function PosCorreiosFreight({ shipping, items, customerZip }: PosCorreiosFreightProps) {
  const quote = usePosCorreiosQuote({ shipping, lines: items, customerZip });
  if (quote.isLoading) return null;
  if (!quote.connected) {
    return (
      <Link to="/settings/shipping" className="block rounded-lg bg-blue-50 p-3 text-sm text-blue-800 hover:bg-blue-100">
        Para calcular o frete dos Correios, ligue o seu contrato em <strong>Configurações › Envio e etiquetas</strong>.
      </Link>
    );
  }

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="pos-zip" className={POS_LABEL}>CEP de entrega</label>
          <input id="pos-zip" inputMode="numeric" maxLength={9} placeholder="00000-000" value={quote.zip} onChange={(event) => quote.setZip(event.target.value)} className={POS_FIELD} />
        </div>
        <div>
          <label htmlFor="pos-box" className={POS_LABEL}>Caixa</label>
          <select id="pos-box" value={quote.box} onChange={(event) => quote.chooseBox(event.target.value)} className={POS_FIELD}>
            <option value="auto">O sistema escolhe pelos produtos</option>
            {quote.boxes.map((box) => <option key={box.id} value={box.id}>{box.name} ({box.lengthCm}x{box.widthCm}x{box.heightCm} cm)</option>)}
            <option value="custom">Outra medida (digitar agora)</option>
          </select>
        </div>
      </div>
      {quote.box === "custom" && <PackageFields idPrefix="pos-package" size={quote.size} onChange={quote.changeSize} />}
      <Button variant="secondary" onClick={quote.calculate} loading={quote.isQuoting} disabled={!quote.canCalculate} className="h-11 w-full">
        Calcular frete
      </Button>
      {!quote.canCalculate && <p className="text-xs text-slate-500">Adicione os produtos para calcular o frete.</p>}
      {quote.error && <p role="alert" className="text-sm text-red-700">{quote.error}</p>}
      {quote.isStale && !quote.isQuoting && <p className="text-xs text-amber-700">Os produtos, o CEP ou a caixa mudaram: clique em Calcular frete de novo.</p>}
      {quote.result && <PosCorreiosOptions result={quote.result} chosen={quote.chosen} onChoose={quote.choose} />}
    </div>
  );
}
