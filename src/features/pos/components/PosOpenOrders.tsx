import { ClipboardList } from "lucide-react";

import { useEditableOpenOrdersQuery } from "@/features/orders/hooks/orders.queries";
import { getSalesChannelLabel } from "@/features/orders/orders.constants";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { Order } from "@/features/orders/orders.types";
import type { PosSale } from "@/features/pos/hooks/usePosSale";

function OpenOrderButton({ order, current, loading, onOpen }: { order: Order; current: boolean; loading: boolean; onOpen: () => void }) {
  const { formatCurrency, formatDate } = useSettings();
  return (
    <button type="button" onClick={onOpen} disabled={current || loading} aria-current={current}
      className={`w-full rounded-lg border px-3 py-2 text-left transition ${current ? "border-green-500 bg-green-50" : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"}`}>
      <span className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-semibold text-slate-900">#{order.orderNumber}</span>
        <span className="text-sm font-semibold text-slate-900">{formatCurrency(order.total)}</span>
      </span>
      <span className="block truncate text-xs text-slate-600">{order.customerName}</span>
      <span className="block truncate text-xs text-slate-400">
        {loading ? "Abrindo..." : current ? "Aberto agora" : `${formatDate(order.createdAt)} · ${getSalesChannelLabel(order.salesChannel)}`}
      </span>
    </button>
  );
}

/** Pedidos salvos em aberto (sem nada recebido): clique para reabrir no caixa, mudar, salvar de novo ou finalizar. */
export function PosOpenOrders({ sale }: { sale: PosSale }) {
  const query = useEditableOpenOrdersQuery();
  const orders = query.data ?? [];
  const { reopen, checkout, hasItems } = sale;

  const open = (order: Order) => {
    const busy = hasItems || checkout.editing;
    if (busy && !window.confirm(`Abrir o pedido #${order.orderNumber}? A venda que está na tela agora sai sem salvar.`)) return;
    reopen.reopen(order.id);
  };

  return (
    <section aria-label="Pedidos em aberto" className="space-y-2 xl:flex xl:min-h-0 xl:flex-1 xl:flex-col">
      <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
        <ClipboardList className="h-4 w-4 text-slate-500" aria-hidden="true" />
        Pedidos em aberto {orders.length > 0 && <span className="font-normal text-slate-500">({orders.length})</span>}
      </h2>
      {query.isLoading && <p className="text-xs text-slate-500">Carregando...</p>}
      {query.isError && (
        <p className="text-xs text-red-700">
          Não deu para carregar os pedidos. <button type="button" onClick={() => void query.refetch()} className="font-medium underline">Tentar de novo</button>
        </p>
      )}
      {!query.isLoading && !query.isError && orders.length === 0 && (
        <p className="text-xs text-slate-500">Nenhum pedido em aberto. Use "Deixar em aberto" para guardar uma venda e terminar depois.</p>
      )}
      <ul className="max-h-[28rem] space-y-2 overflow-y-auto pr-1 xl:max-h-none xl:min-h-0 xl:flex-1">
        {orders.map((order) => (
          <li key={order.id}>
            <OpenOrderButton order={order} current={checkout.editing?.orderId === order.id} loading={reopen.loadingId === order.id} onOpen={() => open(order)} />
          </li>
        ))}
      </ul>
    </section>
  );
}
