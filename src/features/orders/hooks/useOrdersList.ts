import { useState } from "react";
import { useSearchParams } from "react-router-dom";

import { useOrdersQuery } from "@/features/orders/hooks/orders.queries";
import { useDebounce } from "@/hooks/useDebounce";
import { presetSelection, type PeriodSelection } from "@/utils/period";

import type {
  OrderStatus,
  PaymentStatus,
} from "@/features/orders/orders.types";

/** Busca, filtros e página da listagem; mudar um filtro volta para a página 1. */
export function useOrdersList() {
  const [search, setSearch] = useState("");
  // Abre nos pedidos em aberto; "/orders?status=all" (ou outra situação) abre já filtrado.
  const [params] = useSearchParams();
  const [status, setStatus] = useState<OrderStatus | "all">(() => (params.get("status") as OrderStatus | "all" | null) ?? "pending");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | "all">("all");
  // Como no Bling: abre nos pedidos de hoje. "?periodo=todos" (link do painel) abre em todas as datas.
  const [period, setPeriod] = useState<PeriodSelection | null>(() => (params.get("periodo") === "todos" ? null : presetSelection("today")));
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 200);

  const query = useOrdersQuery({
    search: debouncedSearch,
    status,
    paymentStatus,
    period,
    page,
    pageSize: 10,
  });

  function withPageReset<T>(setter: (value: T) => void) {
    return (value: T) => {
      setter(value);
      setPage(1);
    };
  }

  return {
    query,
    search,
    status,
    paymentStatus,
    period,
    setPage,
    setPeriod: withPageReset(setPeriod),
    setSearch: withPageReset(setSearch),
    setStatus: withPageReset(setStatus),
    setPaymentStatus: withPageReset(setPaymentStatus),
  };
}
