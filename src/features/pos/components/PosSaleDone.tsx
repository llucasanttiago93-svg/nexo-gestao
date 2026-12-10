import { CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";

import { useSettings } from "@/features/settings/hooks/useSettings";

import type { PosSaleResult } from "@/features/pos/pos.types";

interface PosSaleDoneProps {
  sale: PosSaleResult;
  onNewSale: () => void;
}

/** Aviso de venda concluída, com atalho para a próxima. */
export function PosSaleDone({ sale, onNewSale }: PosSaleDoneProps) {
  const { formatCurrency } = useSettings();

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-green-200 bg-green-50 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <CheckCircle2 className="h-6 w-6 shrink-0 text-green-600" />
        <p className="text-sm text-green-800">
          Venda <strong>#{sale.orderNumber}</strong> concluída: {formatCurrency(sale.total)}.
        </p>
      </div>
      <div className="flex gap-2">
        <Link to={`/orders/${sale.orderId}`} className="inline-flex h-10 items-center rounded-lg border border-green-300 bg-white px-4 text-sm font-medium text-green-800">
          Ver pedido
        </Link>
        <button type="button" onClick={onNewSale} className="h-10 rounded-lg bg-green-600 px-4 text-sm font-semibold text-white">
          Nova venda
        </button>
      </div>
    </div>
  );
}
