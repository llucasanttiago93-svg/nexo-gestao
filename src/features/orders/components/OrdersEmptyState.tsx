import { Link } from "react-router-dom";

import { ORDER_STATUS_TABS } from "@/features/orders/orders.constants";

import type { useOrdersList } from "@/features/orders/hooks/useOrdersList";

type OrdersList = ReturnType<typeof useOrdersList>;

const LINK_BUTTON = "inline-flex h-9 items-center rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm font-medium text-[var(--color-text-primary)] hover:bg-slate-50";

function title(list: OrdersList): string {
  if (list.search) return `Nenhum pedido encontrado para "${list.search}"`;
  const tab = ORDER_STATUS_TABS.find((item) => item.value === list.status);
  const which = list.status === "all" ? "" : ` (${tab?.label.toLowerCase() ?? ""})`;
  return list.period ? `Nenhum pedido${which} nesse período` : `Nenhum pedido${which}`;
}

/** Lista vazia: diz o porquê e oferece o próximo passo. */
export function OrdersEmptyState({ list }: { list: OrdersList }) {
  return (
    <div className="flex min-h-72 items-center justify-center px-5 py-10 text-center">
      <div className="max-w-md">
        <h2 className="text-sm font-semibold text-[var(--color-text-primary)]">{title(list)}</h2>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          {list.search ? "Confira o número ou o nome, ou busque em todas as datas." : "Mude a data ou a situação para ver outros pedidos."}
        </p>

        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {list.period && <button type="button" onClick={list.showAllDates} className={LINK_BUTTON}>Ver todas as datas</button>}
          {!list.isDefault && <button type="button" onClick={list.clearFilters} className={LINK_BUTTON}>Limpar filtros</button>}
        </div>

        <p className="mt-5 text-xs leading-5 text-[var(--color-text-muted)]">
          Pedidos feitos no Bling não entram sozinhos no Nexo. Para trazer os mais novos, importe o backup de novo em{" "}
          <Link to="/settings/import-bling" className="font-medium text-[var(--color-primary)] hover:underline">Trazer dados do Bling</Link>.
        </p>
      </div>
    </div>
  );
}
