import { Link } from "react-router-dom";

import { useSessionDetailsQuery } from "@/features/pos/hooks/pos.queries";
import { POS_METHOD_LABELS } from "@/features/pos/pos.constants";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { PosPaymentMethod, PosSession } from "@/features/pos/pos.types";

const time = (iso: string) => new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

/** Detalhe de um caixa: vendas por forma de pagamento, retiradas/reforços e a lista de vendas. */
export function PosSessionDetails({ session }: { session: PosSession }) {
  const { formatCurrency } = useSettings();
  const { data, isLoading, isError } = useSessionDetailsQuery(session);

  if (isLoading) return <p className="text-sm text-slate-500">Carregando...</p>;
  if (isError || !data) return <p className="text-sm text-red-700">Não foi possível carregar o detalhe deste caixa. Tente de novo mais tarde.</p>;

  const methods = Object.entries(data.summary.byMethod).filter(([, value]) => value > 0) as [PosPaymentMethod, number][];

  return (
    <div className="grid gap-4 text-sm md:grid-cols-3">
      <div>
        <p className="mb-1 font-semibold text-slate-700">Recebido por forma</p>
        {methods.length === 0 && <p className="text-slate-500">Nenhuma venda.</p>}
        {methods.map(([method, value]) => (
          <p key={method} className="flex justify-between text-slate-600">
            <span>{POS_METHOD_LABELS[method]}</span>
            <span>{formatCurrency(value)}</span>
          </p>
        ))}
      </div>
      <div>
        <p className="mb-1 font-semibold text-slate-700">Retiradas e reforços</p>
        {data.movements.length === 0 && <p className="text-slate-500">Nenhum.</p>}
        {data.movements.map((movement) => (
          <p key={movement.id} className="flex justify-between gap-2 text-slate-600">
            <span className="truncate">
              {time(movement.createdAt)} · {movement.type === "withdrawal" ? "Retirada" : "Reforço"}
              {movement.reason ? ` (${movement.reason})` : ""}
            </span>
            <span className={movement.type === "withdrawal" ? "text-red-700" : "text-green-700"}>
              {movement.type === "withdrawal" ? "-" : "+"}
              {formatCurrency(movement.amount)}
            </span>
          </p>
        ))}
      </div>
      <div>
        <p className="mb-1 font-semibold text-slate-700">Vendas ({data.sales.length})</p>
        <div className="max-h-48 space-y-0.5 overflow-y-auto">
          {data.sales.map((sale) => (
            <Link key={sale.orderId} to={`/orders/${sale.orderId}`} className="flex justify-between text-blue-700 hover:underline">
              <span className={sale.status === "cancelled" ? "line-through" : ""}>
                #{sale.orderNumber} · {time(sale.createdAt)}
              </span>
              <span>{formatCurrency(sale.total)}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
